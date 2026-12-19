import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { toolDefinitions } from '../lib/tools.js'
import { importTexts, readWorkSource, removeWork } from '../lib/import.js'
import { readLibrary, readState, pathsFor, subscribeChanges, sha256 } from '../lib/store.js'
import { addRules, createProfile, loadProfile, verifyEvidence } from '../lib/profile.js'
import { measureWork } from '../lib/learn.js'
import { createLlm } from '../lib/llm.js'
import { buildBrief } from '../lib/compiler.js'

const a = '第一章 清晨\n' + '他走到村口时，雨还没有停。'.repeat(18)
const b = '第二章 黄昏\n' + '清风把地上的纸吹远了。'.repeat(18)
const book = '测试书'

async function fixture(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'voice-stability-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  await fs.writeFile(path.join(dir, 'a.txt'), a)
  await fs.writeFile(path.join(dir, 'b.txt'), b)
  const tools = new Map(toolDefinitions().map(tool => [tool.name, tool]))
  const call = (name, args) => tools.get('voice_' + name).execute({ dir, book, ...args }, { cwd: dir })
  const upload = (text, options) => importTexts(dir, book, [{ text, name: '稿件.txt' }], options)
  return { dir, call, upload, paths: pathsFor(dir, book) }
}

test('工具导入、上传、重复导入并发后索引与目录一致，移除和统计不丢更新', async t => {
  const { dir, call, upload, paths } = await fixture(t)
  const batch = await Promise.all([
    call('import', { action: 'import', path: path.join(dir, 'a.txt') }),
    upload(b), upload(a), upload(b),
  ])
  assert.equal(batch.flatMap(result => result.imported).length, 2)
  assert.deepEqual(batch.flatMap(result => result.skipped.map(item => item.reason)), ['duplicate', 'duplicate'])
  const ids = (await readLibrary(dir, book)).works.map(w => w.workId).sort()
  assert.deepEqual((await fs.readdir(paths.works)).sort(), ids)
  await Promise.all([measureWork(dir, book, ids[0]), removeWork(dir, book, ids[1]), upload(a + b)])
  const saved = await readLibrary(dir, book)
  assert.equal(saved.works.length, 2)
  assert.equal(saved.works.find(w => w.workId === ids[0]).status, 'measured')
  assert.deepEqual((await fs.readdir(paths.works)).sort(), saved.works.map(w => w.workId).sort())
})

test('混合批次报告每个失败，继续处理后续文件', async t => {
  const { dir, call } = await fixture(t)
  await fs.writeFile(path.join(dir, 'bad.txt'), '太短')
  const result = await call('import', { action: 'import', paths: ['a', 'bad', 'missing', 'b'].map(name => path.join(dir, name + '.txt')) })
  assert.deepEqual(result.imported.map(w => w.title), ['a', 'b'])
  assert.deepEqual(result.skipped.map(w => w.reason).sort(), ['ENOENT', 'too-short'])
})

test('索引提交失败后保留旧作品，无孤立目录，重试可成功', async t => {
  const { dir, upload, paths } = await fixture(t)
  const first = (await upload(a)).imported[0]
  const rename = fs.rename
  const mocked = t.mock.method(fs, 'rename', async (from, to) => {
    if (to === paths.library) throw Object.assign(Error('模拟写盘失败'), { code: 'EIO' })
    return rename(from, to)
  })
  const failed = await upload(b)
  mocked.mock.restore()
  assert.equal(failed.skipped[0].reason, 'EIO')
  assert.deepEqual(await fs.readdir(paths.works), [first.workId])
  assert.equal((await readState(dir, book)).revision, 1)
  assert.equal((await upload(b)).imported.length, 1)
  assert.equal((await readLibrary(dir, book)).works.length, 2)
})

test('外链作品保留手工分章，原文变化后不套用旧偏移', async t => {
  const { dir, call } = await fixture(t)
  const file = path.join(dir, 'a.txt')
  const result = await call('import', { action: 'import', path: file, keepSource: false })
  const { workId } = result.imported[0]
  await call('import', { action: 'fixChapters', workId, overrides: [{ start: 0, title: '甲' }, { start: 100, title: '乙' }] })
  const chapters = await call('import', { action: 'chapters', workId })
  assert.deepEqual(chapters.chapters.map(c => c.title), ['甲', '乙'])
  await fs.writeFile(file, b)
  await assert.rejects(readWorkSource(dir, book, workId), { code: 'source-changed' })
})

test('检查作者作品本章不与自身比较，直接提供文本时仍执行重合保护', async t => {
  const { call, upload } = await fixture(t)
  const { workId } = (await upload(a, { sourceType: 'own' })).imported[0]
  const own = await call('check', { action: 'lint', workId, chapter: 1 })
  assert.equal(own.pass, true)
  const other = await call('check', { action: 'lint', text: a, workId, chapter: 1 })
  assert.equal(other.pass, false)
  assert.equal(other.overlapCoverage.checked, 1)
})

test('技法卡逐章核对引文与摘要，无效提交不改档案或版本', async t => {
  const { upload, dir } = await fixture(t)
  const { workId } = (await upload(a + '\n' + b)).imported[0]
  await measureWork(dir, book, workId)
  const profile = await createProfile(dir, book)
  const quote = '清风把地上的纸吹远了'
  const valid = { workId, quote, chapter: 2, hash: sha256(quote) }
  for (const patch of [{ chapter: 1 }, { chapter: 99 }, { hash: '错误' }, { workId: '不存在' }]) {
    const evidence = { ...valid, ...patch }
    assert.equal((await verifyEvidence(dir, book, evidence)).found, false)
    await assert.rejects(addRules(dir, book, profile.id, [{ title: '虚构', evidence: [evidence] }]), { code: 'bad-evidence' })
  }
  assert.equal((await readState(dir, book)).revision, profile.revision)
  const result = await addRules(dir, book, profile.id, [{ title: '有依据', evidence: [valid] }])
  assert.equal(result.added[0].supporting_evidence[0].chapter, 2)
})

test('书级变更逐次通知，档案在通知时已经可以读取', async t => {
  const { dir, call, upload } = await fixture(t)
  const updates = []
  const snapshots = []
  t.after(subscribeChanges(event => {
    if (event.book !== book) return
    updates.push(event.revision)
    if (event.kind === 'create') snapshots.push(loadProfile(dir, book))
  }))
  const { workId } = (await upload(a)).imported[0]
  await measureWork(dir, book, workId)
  const profile = await createProfile(dir, book)
  await call('profile', { action: 'set-packs', packs: ['zh-fiction'] })
  await call('rating', { action: 'enable' })
  await upload(b)
  assert.deepEqual(updates, [1, 2, 3, 4, 5, 6])
  assert.equal((await snapshots[0]).revision, profile.revision)
  assert.equal((await readState(dir, book)).revision, 6)
})

test('评分列表保留喜欢和不喜欢，确认前后均可区分', async t => {
  const { call, upload } = await fixture(t)
  const { workId } = (await upload(a)).imported[0]
  for (const polarity of ['like', 'dislike']) {
    const { recorded } = await call('rating', { action: 'record', chapter: 1, workId, polarity, quote: '雨还没有停' })
    for (const status of ['pending', 'confirmed']) {
      if (status === 'confirmed') await call('rating', { action: 'confirm', ids: [recorded.id] })
      const result = await call('rating', { action: 'list', status, polarity })
      assert.equal(result.items[0].polarity, polarity)
    }
  }
})

test('默认模型切换立即生效，显式选择保持固定', async () => {
  const seen = []
  let model = 'A'
  const llm = { async *stream(input) { seen.push(input.model); yield { type: 'text-delta', text: '输出' } } }
  const ctx = { get: name => name === 'llm' ? llm : { currentSelection: () => ({ provider: '模拟', model }) } }
  const run = createLlm(ctx)
  const fixed = createLlm(ctx, { provider: '模拟', model: 'C' })
  await run({})
  model = 'B'
  await run({})
  await fixed({})
  assert.deepEqual(seen, ['A', 'B', 'C'])
})

test('简报裁剪后按最终内容计数，硬约束超额时保留并告警', () => {
  const profile = { identity: { summary: '长句。'.repeat(20) }, anchors: [{ text: a }], samples: [{ text: b }] }
  const small = buildBrief(profile, { budget: 100 })
  assert.ok(small.chars <= 100)
  assert.equal(small.anchors, 0)
  assert.equal(small.markdown.includes('【样段】'), small.sample > 0)
  const forced = buildBrief(profile, { budget: 8, hardConstraints: { forbidden: ['不可删除'] } })
  assert.match(forced.markdown, /不可删除/)
  assert.equal(forced.overBudget, forced.chars - 8)
  assert.ok(forced.warnings.some(message => message.includes('超出预算')))
})
