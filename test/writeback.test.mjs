import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { toolDefinitions } from '../lib/tools.js'
import { writeAtomic } from '../lib/store.js'
import { buildOverlapIndex, findOverlap } from '../lib/overlap.js'

const original = '他推开门，雪落在肩上。屋里没有灯，只有灶膛里一点红。他眼中闪过一丝犹豫，嘴角勾起一抹弧度。他站了一会儿，才把门带上。'
const revised = original.replace('眼中闪过一丝犹豫，嘴角勾起一抹弧度', '停了一下，把手按在门框上')

async function fixture(t, bytes = original) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'voice-writeback-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const file = path.join(dir, 'chapter.txt')
  await fs.writeFile(file, bytes)
  const run = (llm, options = {}) => toolDefinitions({ llm }).find(tool => tool.name === 'voice_polish')
    .execute({ dir, book: 'test', path: 'chapter.txt', fix: true, write: true, ...options }, { cwd: dir })
  return { dir, file, run }
}

test('同一相对路径读取与写回，备份与原始字节相同，保留 BOM、缩进和换行', async t => {
  for (const encoding of ['utf8', 'utf16le', 'utf16be']) {
    const bytes = body => {
      const value = Buffer.from('\uFEFF　　' + body + '  \r\n\r\n', encoding === 'utf8' ? encoding : 'utf16le')
      return encoding === 'utf16be' ? value.swap16() : value
    }
    const { file, run } = await fixture(t, bytes(original))
    const result = await run(async () => revised)
    assert.equal(result.changes.length, 1)
    assert.deepEqual(await fs.readFile(file), bytes(revised))
    assert.deepEqual(await fs.readFile(result.backup), bytes(original))
  }
})

test('没有命中或全部被拒时，不产生备份也不改任何字节', async t => {
  for (const body of ['\uFEFF　　天亮了。  \r\n', original]) {
    const { dir, file, run } = await fixture(t, body)
    const result = await run(async () => '太短')
    assert.equal(result.changes.length, 0)
    assert.equal(result.written, undefined)
    assert.equal(await fs.readFile(file, 'utf8'), body)
    assert.deepEqual(await fs.readdir(dir), ['chapter.txt'])
  }
})

test('等待模型时保存新稿，拒绝覆盖并保留可对照的候选', async t => {
  const { file, run } = await fixture(t)
  const result = await run(async () => {
    await fs.writeFile(file, '作者的新稿')
    return revised
  })
  assert.equal(result.code, 'draft-conflict')
  assert.equal(result.revised, revised)
  assert.equal(result.written, undefined)
  assert.equal(await fs.readFile(file, 'utf8'), '作者的新稿')
})

test('两个模型同时返回时只有一个可以提交同一版本的稿件', async t => {
  const { run, file } = await fixture(t)
  let count = 0
  let release
  const both = new Promise(resolve => { release = resolve })
  const respond = async () => {
    if (++count === 2) release()
    await both
    return revised
  }
  const results = await Promise.all([run(respond), run(respond)])
  assert.equal(results.filter(r => r.written).length, 1)
  assert.equal(results.filter(r => r.code === 'draft-conflict').length, 1)
  assert.equal(await fs.readFile(file, 'utf8'), revised)
})

test('未命中的同段邻句不可替换', async t => {
  const { run, file } = await fixture(t)
  const result = await run(async () => revised.replace('雪落在肩上', '雨落在肩上'))
  assert.equal(result.rejected[0].reason, 'context-changed')
  assert.equal(await fs.readFile(file, 'utf8'), original)
})

test('两个命中窗口的上下文起点相同时，按编辑位置逆序合并', async t => {
  const body = '他感到害怕。雨落在屋檐上，水顺着瓦片淌了下来。她感到不安。'
  const { file, run } = await fixture(t, body)
  const result = await run(async ({ user }) => user.includes('以下原句，段落中其他文字须逐字保留】\n她感到不安。')
    ? body.replace('她感到不安', '她敲了敲窗')
    : body.replace('他感到害怕', '他停住脚步，侧耳听'))
  assert.equal(result.changes.length, 2)
  assert.equal(await fs.readFile(file, 'utf8'), '他停住脚步，侧耳听。雨落在屋檐上，水顺着瓦片淌了下来。她敲了敲窗。')
})

test('过长的命中句提示人工处理，不截取中间片段或消耗模型调用', async t => {
  const { run } = await fixture(t, '雨'.repeat(320) + '他感到害怕。')
  const preview = await run(null, { fix: false })
  assert.equal(preview.estCalls, 0)
  assert.equal(preview.needsAuthor, 1)
  const result = await run(async () => '不应调用')
  assert.equal(result.rounds, 0)
  assert.equal(result.rejected[0].reason, 'sentence-too-long')
})

test('契约忽略普通数组，全文复检拒绝跨句新增禁词', async t => {
  const { dir, run, file } = await fixture(t)
  const project = path.join(dir, '.dsh-novel-fanfic', 'demo')
  await fs.mkdir(project, { recursive: true })
  await fs.writeFile(path.join(project, 'project.json'), JSON.stringify({
    aliases: ['灶膛'], sections: [{ forbidden: ['门框上。他站'] }],
  }))
  const result = await run(async () => revised)
  assert.equal(result.before.block, 0)
  assert.equal(result.code, 'blocked')
  assert.equal(result.blockers[0].quote, '门框上。他站')
  assert.equal(result.needsAuthor, 1)
  assert.equal(await fs.readFile(file, 'utf8'), original)
})

test('原子替换失败时保留原稿，清理临时文件', async t => {
  const { file, dir } = await fixture(t)
  await assert.rejects(writeAtomic(file, revised, { beforeReplace() { throw Error('写入冲突') } }), /写入冲突/)
  assert.equal(await fs.readFile(file, 'utf8'), original)
  assert.deepEqual(await fs.readdir(dir), ['chapter.txt'])
})

test('预览与实际重试上限一致，拒绝无效轮次', async t => {
  const { run } = await fixture(t)
  const preview = await run(null, { fix: false, maxRounds: 5, maxWindows: 1 })
  const result = await run(async () => '太短', { maxRounds: 5, maxWindows: 1 })
  assert.equal(preview.estCalls, 5)
  assert.equal(result.rounds, 5)
  for (const maxRounds of [0, -1, 0.5, 6]) {
    await assert.rejects(run(null, { fix: false, maxRounds }), { code: 'bad-limit' })
  }
})

test('20 字重合覆盖各起始位置、长篇末尾、多部作品和相邻命中', () => {
  const phrase = '黄昏时他沿山道走了好久才看见村口的老槐树'
  assert.equal(phrase.length, 20)
  for (let i = 0; i < 10; i++) {
    const index = buildOverlapIndex([{ text: '山'.repeat(600000 + i) + phrase }, { text: original }])
    assert.equal(findOverlap('开头' + phrase + original.slice(0, 20), index).length, 2)
    assert.equal(findOverlap(phrase.slice(0, -1) + '水', index).length, 0)
  }
})
