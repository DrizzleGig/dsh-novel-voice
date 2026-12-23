import { runInNewContext } from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { importTexts } from '../lib/import.js'
import { measureWork } from '../lib/learn.js'
import { acceptCandidate, aggregateFeedback, pendingCandidates, recordFeedback } from '../lib/feedback.js'
import { createProfile, loadProfile, readHistory, setRuleStatus, setWeights } from '../lib/profile.js'
import { pathsFor, readLibrary } from '../lib/store.js'
import { toolDefinitions } from '../lib/tools.js'

const book = 'book'
const text = '第一章 渡口\n' + ('雨停了。她收起伞，抖掉袖口的水。船在岸边碰了一下。'.repeat(8) + '\n').repeat(10)

async function workspace(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'voice-sidebar-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return dir
}

async function seed(dir) {
  const result = await importTexts(dir, book, [{ name: '渡口.txt', text }])
  const [work] = (await readLibrary(dir, book)).works
  assert.equal(result.imported.length, 1)
  await measureWork(dir, book, work.workId)
}

async function feedback(dir, count) {
  for (let i = 1; i <= count; i++) {
    for (let j = 0; j < 2; j++) await recordFeedback(dir, book, { kind: 'comment', text: '第' + i + '处留白' })
  }
  return (await aggregateFeedback(dir, book)).pending
}

test('技法分析不覆盖读者反馈，超过六条的待办仍可处理', async t => {
  const dir = await workspace(t)
  await seed(dir)
  const pending = await feedback(dir, 8)
  assert.equal(pending.length, 8)
  const tool = toolDefinitions({ llm: async () => '[]' }).find(v => v.name === 'voice_learn')
  const result = await tool.execute({ dir, book, action: 'analyze' })
  assert.ok(result.samples > 0)
  assert.deepEqual(await pendingCandidates(dir, book), pending)
  assert.deepEqual((await aggregateFeedback(dir, book)).pending, pending)
  await fs.access(path.join(pathsFor(dir, book).profiles, 'extracted-techniques.json'))
})

test('缺少档案不吞反馈，重试或双击只写一条规则，旧页面不能覆盖新版本', async t => {
  const dir = await workspace(t)
  await seed(dir)
  const [item] = await feedback(dir, 1)
  await assert.rejects(acceptCandidate(dir, book, null, item.id), { code: 'no-profile' })
  assert.equal((await pendingCandidates(dir, book)).length, 1)
  const original = await createProfile(dir, book)
  const attempts = await Promise.allSettled([1, 2].map(() => acceptCandidate(dir, book, original.id, item.id)))
  assert.equal(attempts.filter(x => x.status === 'fulfilled').length, 1)
  assert.equal(attempts.find(x => x.status === 'rejected').reason.code, 'decided')
  const saved = await loadProfile(dir, book, original.id)
  const accepted = saved.rules.filter(rule => rule.feedbackId === item.id)
  assert.equal(accepted.length, 1)
  assert.deepEqual(await pendingCandidates(dir, book), [])
  await assert.rejects(setWeights(dir, book, saved.id, {}, original.revision), { code: 'stale-profile' })
  await assert.rejects(setRuleStatus(dir, book, saved.id, accepted[0].id, 'rejected', original.revision), { code: 'stale-profile' })
  assert.deepEqual(await loadProfile(dir, book, saved.id), saved)
  await setWeights(dir, book, saved.id, { global: { 'm-immersive': 41, 'm-tight': 35, 'm-restrained': 25 } }, saved.revision)
  const [latest] = await readHistory(dir, book, saved.id)
  const summary = latest.changes.find(change => change.kind === 'weights').text
  assert.equal([...summary.matchAll(/(\d+)%/g)].reduce((sum, match) => sum + Number(match[1]), 0), 100)
})

test('不同宿主进程同时导入，书架保留每部作品且释放写锁', async t => {
  const dir = await workspace(t)
  const run = promisify(execFile)
  const source = new URL('../lib/import.js', import.meta.url).href
  const script = `import { importTexts } from ${JSON.stringify(source)}
    const [dir, name] = process.argv.slice(1)
    await importTexts(dir, 'book', [{ name, text: name + '\\n' + ${JSON.stringify(text)} }])`
  await Promise.all(['雾灯.txt', '渡口.txt', '风声.txt'].map(name =>
    run(process.execPath, ['--input-type=module', '-e', script, dir, name])))
  assert.equal((await readLibrary(dir, book)).works.length, 3)
  await assert.rejects(fs.access(pathsFor(dir, book).library + '.lock'), { code: 'ENOENT' })
})

test('标题按钮打开指定侧栏，挂载失败后可重试，连接共用且不重放失败的写入', async () => {
  let client, kind, opened, mounts = 0, writes = 0, disposed = 0
  const slots = new Map()
  const cleanups = []
  const react = { createElement: (type, props) => ({ type, props }), useState: () => [false, () => {}] }
  const loader = { load({ factory }) { client = factory(() => react) } }
  const source = await fs.readFile(new URL('../client.js', import.meta.url), 'utf8')
  runInNewContext(source, { window: { __ModuleLoader__: loader } })
  const services = {
    sidebarRightTabs: { register: tab => { kind = tab.kind } },
    sidebarRight: { openTab: tab => { opened = tab } },
    'remote.voiceStudio': new Proxy({
      panel: async id => id,
      setMode: async () => { writes++; throw new Error('写入中断') },
    }, { get: (target, key) => target[key] ?? (() => { throw new Error('无效远程方法 ' + String(key)) }) }),
  }
  const ctx = {
    get: key => services[key],
    inject: (_, run) => run(ctx),
    effect(run) { const dispose = run(); if (typeof dispose === 'function') cleanups.push(dispose) },
    slots: {
      inject: (_, run) => run(),
      register: (slot, render) => { slots.set(slot.name, id => render(slot.inject(id))) },
    },
    remote: { async $mount() {
      if (++mounts === 1) throw new Error('连接失败')
      return () => { disposed++ }
    } },
  }
  await client.apply(ctx)
  const button = slots.get('conversation.session.header.utilities')()
  assert.equal(button.type, 'button')
  await button.props.onClick()
  assert.equal(kind, 'novel-voice')
  assert.equal(opened, kind)
  const { remote } = slots.get('sidebar.right.pane.tab')('session').props
  await assert.rejects(remote.panel('session'), /连接失败/)
  assert.deepEqual(await Promise.all([remote.panel('a'), remote.panel('b')]), ['a', 'b'])
  assert.equal(mounts, 2)
  await assert.rejects(remote.setMode('session', true), /写入中断/)
  assert.equal(writes, 1)
  for (const dispose of cleanups.reverse()) dispose()
  assert.equal(disposed, 1)
  await assert.rejects(remote.panel('session'), /已卸载/)
})
