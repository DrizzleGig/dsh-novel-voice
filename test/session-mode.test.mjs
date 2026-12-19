import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { apply, inject } from '../index.js'
import { createSessionModes, resolveMode } from '../lib/mode.js'
import { readSessions, setSessionMode } from '../lib/store.js'
import { DESCRIPTORS } from '../lib/remote-contract.js'

async function workspace(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'voice-mode-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return dir
}

// Like the native desktop registry, do not consult register(tool, { when }).
function desktop(dir) {
  const names = new Set()
  const events = new Map()
  const existing = []
  let command
  const services = {
    tools: { register: tool => names.add(tool.name) },
    commands: { register: value => { command = value } },
    workingDirectory: { ensure: async () => dir },
    agents: { list: () => existing },
  }
  const ctx = {
    get: name => services[name],
    tools: services.tools,
    on: (name, fn) => events.set(name, fn),
    effect: fn => fn(),
  }
  function agent(id) {
    const masks = new Set()
    const tools = {
      restrict({ deny }) {
        const mask = new Set(deny)
        masks.add(mask)
        return () => masks.delete(mask)
      },
      getAll: () => [...names].filter(name => ![...masks].some(mask => mask.has(name))),
    }
    return { id, ctx: { tools, effect: fn => fn() }, masks }
  }
  return {
    ctx, services, existing, agent,
    emit: (event, data) => events.get(event)(data),
    run: (agent, rawInput) => command.handler({ agent, rawInput }),
  }
}

test('桌面注册表忽略 when 时，既有会话与新会话仍然按各自的偏好隐藏 9 个工具', async t => {
  assert.ok(inject.includes('workingDirectory'))
  assert.ok(inject.includes('agents'))
  const dir = await workspace(t)
  const host = desktop(dir)
  const a = host.agent('a')
  const b = host.agent('b')
  host.existing.push(a)
  await setSessionMode(dir, a.id, 'on')
  await apply(host.ctx)
  assert.equal(a.ctx.tools.getAll().length, 9)
  const pending = host.emit('agent/created', { agent: b })
  assert.deepEqual(b.ctx.tools.getAll(), [])
  await pending
  await host.run(b, '/voice status')
  assert.equal(b.masks.size, 1)
  assert.equal((await host.run(b, '/voice on')).kind, 'success')
  assert.equal(b.ctx.tools.getAll().length, 9)
  await host.run(a, '/voice off')
  assert.deepEqual(a.ctx.tools.getAll(), [])
  assert.equal(b.ctx.tools.getAll().length, 9)
  assert.deepEqual(await readSessions(dir), { b: 'on' })
})

test('工作区异常和偏好读取失败时保持隐藏，恢复后可再次切换', async t => {
  const dir = await workspace(t)
  const host = desktop(dir)
  const a = host.agent('a')
  await apply(host.ctx)
  await host.run(a, 'on')
  host.services.workingDirectory.ensure = async () => { throw new Error('workspace unavailable') }
  const failed = await host.run(a, 'off')
  assert.equal(failed.kind, 'error')
  assert.match(failed.text, /workspace unavailable/)
  assert.deepEqual(a.ctx.tools.getAll(), [])
  host.services.workingDirectory.ensure = async () => dir
  await host.run(a, 'status')
  assert.equal(a.ctx.tools.getAll().length, 9)
  await fs.writeFile(path.join(dir, '.dsh-novel-voice', '_sessions.json'), '{')
  assert.equal((await host.run(a, 'status')).kind, 'error')
  assert.deepEqual(a.ctx.tools.getAll(), [])
})

test('总控开关覆盖独立偏好，命令、侧栏和工具清单一致', async t => {
  const dir = await workspace(t)
  const host = desktop(dir)
  const agent = host.agent('a')
  let driving = false
  host.services.novelConductor = { isDriving: id => id === 'a' && driving }
  await apply(host.ctx)
  const manual = await host.run(agent, 'on')
  assert.match(manual.text, /当前关.*独立偏好.*开/)
  assert.deepEqual(agent.ctx.tools.getAll(), [])
  assert.deepEqual(resolveMode(host.ctx, 'a', true), { controlled: true, manualOn: true, on: false })
  driving = true
  await host.emit('novel-conductor/drive', { sessionId: 'a' })
  assert.equal(agent.ctx.tools.getAll().length, 9)
  await host.run(agent, 'off')
  assert.equal(agent.ctx.tools.getAll().length, 9)
  assert.deepEqual(resolveMode(host.ctx, 'a', false), { controlled: true, manualOn: false, on: true })
  driving = false
  await host.emit('novel-conductor/drive', { agent })
  assert.deepEqual(agent.ctx.tools.getAll(), [])
  assert.deepEqual(await readSessions(dir), {})
})

test('多个会话并发设置偏好不会丢失同工作区的记录', async t => {
  const dir = await workspace(t)
  const ids = Array.from({ length: 12 }, (_, i) => 'agent-' + i)
  await Promise.all(ids.map(id => setSessionMode(dir, id, 'on')))
  assert.deepEqual(Object.keys(await readSessions(dir)).sort(), ids.sort())
})

test('销毁中的旧会话不会覆盖重建会话的限制', async t => {
  const host = desktop(await workspace(t))
  const modes = createSessionModes(host.ctx, ['voice_check'])
  const old = host.agent('same')
  const next = host.agent('same')
  const result = modes.sync(old)
  modes.dispose(old)
  await modes.sync(next)
  await assert.rejects(result, /会话已关闭/)
  modes.dispose(old)
  assert.equal(next.masks.size, 1)
  assert.equal(old.masks.size, 0)
  modes.clear()
  assert.equal(next.masks.size, 0)
})

test('开关的两个远程接口均校验有效状态、控制来源和独立偏好', () => {
  for (const method of ['status', 'setMode']) {
    const codec = DESCRIPTORS.find(item => item.method === method).result.create()
    const valid = { on: false, controlled: true, manualOn: true }
    assert.equal(codec.safeParse(valid).success, true)
    for (const key of Object.keys(valid)) assert.equal(codec.safeParse({ ...valid, [key]: 1 }).success, false)
  }
})
