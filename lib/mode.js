import { getSessionMode, setSessionMode } from './store.js'

// 故事总控在场时，独立偏好只保存，不参与本会话的开关决策。
export function resolveMode(ctx, id, manualOn) {
  const conductor = ctx.get('novelConductor')
  const controlled = typeof conductor?.isDriving === 'function'
  const on = controlled ? conductor.isDriving(id) === true : manualOn
  return { on, controlled, manualOn }
}

// 桌面宿主通过 Agent 作用域的 restrict 过滤工具。注册时的 when 只作兼容。
export function createSessionModes(ctx, names) {
  const sessions = new Map()
  const workspace = ctx.get('workingDirectory')

  function hide(entry) {
    entry.on = false
    const scope = entry.agent.ctx
    if (entry.release || !scope?.tools?.restrict) return
    const install = () => scope.tools.restrict({ deny: names })
    entry.release = scope.effect ? scope.effect(install) : install()
  }

  function dispose(agent) {
    const entry = sessions.get(agent?.id)
    if (!entry || entry.agent !== agent) return
    sessions.delete(agent.id)
    entry.release?.()
  }

  function sync(agent, action = 'status') {
    if (!agent?.id) return
    const id = agent.id
    let entry = sessions.get(id)
    if (entry?.agent !== agent) {
      if (entry) dispose(entry.agent)
      entry = { agent, pending: Promise.resolve() }
      sessions.set(id, entry)
      // 在第一次异步读取前先隐藏，避免新建会话短暂暴露工具。
      hide(entry)
    }
    const current = () => sessions.get(id) === entry
    const update = async () => {
      if (!current()) throw new Error('会话已关闭。')
      if (!workspace?.ensure) throw new Error('工作区服务尚未就绪，创作风格工具已隐藏。')
      const dir = await workspace.ensure(agent)
      if (!dir) throw new Error('拿不到当前工作区，创作风格工具已隐藏。')
      if (!current()) throw new Error('会话已关闭。')
      if (action !== 'status') await setSessionMode(dir, id, action)
      const { mode } = await getSessionMode(dir, id)
      if (!current()) throw new Error('会话已关闭。')
      const state = resolveMode(ctx, id, mode === 'on')
      if (state.on) {
        entry.release?.()
        entry.release = null
        entry.on = true
      } else {
        hide(entry)
      }
      return state
    }
    const result = entry.pending.then(update)
    entry.pending = result.catch(() => { if (current()) hide(entry) })
    return result
  }

  return {
    sync,
    visible: id => sessions.get(id)?.on === true,
    find: id => sessions.get(id)?.agent,
    dispose,
    clear() {
      for (const { agent } of sessions.values()) dispose(agent)
    },
  }
}
