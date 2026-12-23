window.__ModuleLoader__.load({
  id: 'dsh-novel-voice',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /* ════════════════════════════════════════════════════════════════════════
     * 0. Remote contract — keep in sync with lib/remote-contract.js.
     *    Duplicated because this browser factory cannot import a Host module.
     * ════════════════════════════════════════════════════════════════════════ */
    function scalar(validate) {
      return {
        parse(value) {
          validate(value)
          return value
        },
        safeParse(value) {
          try {
            validate(value)
            return { success: true, data: value }
          } catch (error) {
            return { success: false, error }
          }
        },
      }
    }
    const sessionIdSchema = scalar((value) => {
      if (typeof value !== 'string' || value.length === 0) throw new Error('sessionId must be a non-empty string')
    })
    const booleanSchema = scalar((value) => {
      if (typeof value !== 'boolean') throw new Error('on must be a boolean')
    })
    const jsonObjectSchema = scalar((value) => {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('expected a JSON object')
    })
    const modeResultSchema = scalar((value) => {
      if (!value || !['on', 'controlled', 'manualOn'].every(key => typeof value[key] === 'boolean')) {
        throw new Error('expected boolean on, controlled and manualOn')
      }
    })
    const panelResultSchema = scalar((value) => {
      if (!value || typeof value !== 'object') throw new Error('panel result must be an object')
    })
    const codec = (typeSymbol, schema) => ({ mode: 'strict', typeSymbol, create: () => schema })
    const param = (name, schema) => ({ name, wire: name, source: 'json', codec: codec(name, schema) })
    const TYPERT_REMOTE = {
      package: 'dsh-novel-voice',
      descriptors: [
        ['status', [param('sessionId', sessionIdSchema)], modeResultSchema, 'VoiceMode'],
        ['setMode', [param('sessionId', sessionIdSchema), param('on', booleanSchema)], modeResultSchema, 'VoiceMode'],
        ['panel', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['brief', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['mirror', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['chapterText', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['verifyEvidence', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['saveWeights', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['setRuleStatus', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['setRulePacks', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['setPersonaStatus', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['personaDetail', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['readerToggle', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['readerRecord', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['readerDecide', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['addBan', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['aggregate', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['acceptCandidate', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['rejectCandidate', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['importFolder', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['importPath', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['importTexts', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['measureWorks', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['extractTechniques', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['removeWork', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
        ['createProfile', [param('sessionId', sessionIdSchema), param('options', jsonObjectSchema)], panelResultSchema, 'VoicePanel'],
      ].map(([method, parameters, result, typeSymbol]) => ({
        id: `dsh-novel-voice#voiceStudio/${method}`,
        namespace: 'voiceStudio',
        service: 'voiceStudio',
        method,
        invocation: { kind: 'direct' },
        parameters,
        result: codec(typeSymbol, result),
      })),
    }

    /* ════════════════════════════════════════════════════════════════════════
     * 1. 排字房 theme + primitives
     * ════════════════════════════════════════════════════════════════════════ */
    const T = {
      bg: 'var(--dsw-alias-bg-base, #f7f8fa)',
      card: 'var(--dsw-alias-bg-l1, #fff)',
      card2: 'var(--dsw-alias-bg-l2, #eff2f6)',
      ink: 'var(--dsw-alias-label-primary, #222936)',
      muted: 'var(--dsw-alias-label-secondary, #505d70)',
      faint: 'var(--dsw-alias-label-tertiary, #667389)',
      line: 'var(--dsw-alias-border-l1, #dce1e9)',
      line2: 'var(--dsw-alias-border-l2, #c8cfdb)',
      accent: 'var(--dsw-alias-brand-primary, #3458af)',
      accentSoft: 'var(--dsw-alias-bg-accent, color-mix(in srgb, var(--dsw-alias-brand-primary, #3458af) 10%, transparent))',
      accentInk: 'var(--dsw-alias-label-inverse, #fff)',
      mark: 'var(--dsw-alias-state-warning, #a2653b)',
      ok: 'var(--dsw-alias-state-success, #3f6b57)',
      block: 'var(--dsw-alias-state-danger, #a33d3d)',
      serif: 'SimSun, 宋体, "Noto Serif SC", serif',
      sans: '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
      mono: '"Cascadia Mono", Consolas, monospace',
    }
    const MODE_COLOR = { 'm-immersive': T.accent, 'm-tight': T.mark, 'm-restrained': T.ok }
    const THEME_OPTIONS = [
      { id: 'auto', label: '跟随宿主', vars: {} },
      {
        id: 'paper', label: '纸白',
        vars: {
          '--dsw-alias-bg-base': '#f3eee4', '--dsw-alias-bg-l1': '#faf6ec', '--dsw-alias-bg-l2': '#efe7d8',
          '--dsw-alias-label-primary': '#2a2620', '--dsw-alias-label-secondary': '#756c5e', '--dsw-alias-label-tertiary': '#a39886',
          '--dsw-alias-border-l1': '#d8cdbb', '--dsw-alias-border-l2': '#c6b9a4',
          '--dsw-alias-brand-primary': '#8e4a32', '--dsw-alias-label-inverse': '#f7f4ee',
          '--dsw-alias-state-warning': '#a83a2c', '--dsw-alias-state-success': '#3f6f5b',
        },
      },
      {
        id: 'white', label: '白纸',
        vars: {
          '--dsw-alias-bg-base': '#f7f7f7', '--dsw-alias-bg-l1': '#ffffff', '--dsw-alias-bg-l2': '#f0f0f0',
          '--dsw-alias-label-primary': '#1f1f1f', '--dsw-alias-label-secondary': '#66605a', '--dsw-alias-label-tertiary': '#99938b',
          '--dsw-alias-border-l1': '#e3e3e3', '--dsw-alias-border-l2': '#cfcfcf',
          '--dsw-alias-brand-primary': '#3f4f9e', '--dsw-alias-label-inverse': '#ffffff',
          '--dsw-alias-state-warning': '#a84a3a', '--dsw-alias-state-success': '#3f6f5b',
        },
      },
      {
        id: 'dark', label: '墨黑',
        vars: {
          '--dsw-alias-bg-base': '#1f1c17', '--dsw-alias-bg-l1': '#27231d', '--dsw-alias-bg-l2': '#302b24',
          '--dsw-alias-label-primary': '#ece5d8', '--dsw-alias-label-secondary': '#b4a996', '--dsw-alias-label-tertiary': '#83796a',
          '--dsw-alias-border-l1': '#3d372e', '--dsw-alias-border-l2': '#51483b',
          '--dsw-alias-brand-primary': '#8aa0d8', '--dsw-alias-label-inverse': '#1f1c17',
          '--dsw-alias-state-warning': '#d27a6b', '--dsw-alias-state-success': '#7fa995',
        },
      },
    ]
    const THEME_BY_ID = new Map(THEME_OPTIONS.map((item) => [item.id, item]))
    const SCENE_ORDER = ['日常过渡', '动作战斗', '悬疑对峙', '对话', '心理情感', '描写环境']
    const SCENE_LABEL = { 日常过渡: '日常', 动作战斗: '战斗', 悬疑对峙: '对峙', 对话: '对话', 心理情感: '心理', 描写环境: '描写' }
    const ACTION_LABEL = {
      create: '建立档案', confirm: '确认档案', update: '更新总则', weights: '调整权重',
      'add-rules': '加入技法', 'rule-status': '改规则状态', regenerate: '重建锚点/样段', rollback: '回滚',
      'profile-write': '写档案',
    }
    const DETECTOR_LABEL = {
      'cliche-density': '套话密度',
      'negation-parallel': '否定—修正',
      'paragraph-closure': '段末升华',
      'emotion-naming': '抽象情绪直述',
      repetition: '重复',
      overlap: '20 字重合',
      contract: '同人禁忌',
    }
    const PANEL_CSS = `
      .dsh-voice-panel { container-type: inline-size; overflow-wrap: anywhere; line-height: 1.55; }
      .dsh-voice-panel *, .dsh-voice-panel *::before, .dsh-voice-panel *::after { box-sizing: border-box; }
      .dsh-voice-panel :is(button,select,input,textarea) { min-width: 0; }
      .dsh-voice-panel :is(button,select,input:not([type=range])) { min-height: 32px; }
      .dsh-voice-panel button { line-height: 1.4; }
      .dsh-voice-panel button:not(:disabled):hover { box-shadow: inset 0 0 0 100vmax color-mix(in srgb, currentColor 8%, transparent); }
      .dsh-voice-panel button:not(:disabled):active { opacity: .75; }
      .dsh-voice-panel button:disabled { cursor: default; }
      .dsh-voice-panel option { background: ${T.bg}; color: ${T.ink}; }
      .dsh-voice-panel pre { user-select: text; }
      .dsh-voice-panel .voice-line { display: flex; align-items: center; gap: 8px; }
      .dsh-voice-panel .voice-row { display: flex; width: 100%; align-items: center; gap: 10px; padding: 10px 4px; cursor: pointer;
        font: 13px/1.55 ${T.sans}; color: ${T.ink}; border: none; background: transparent; text-align: left; border-bottom: 1px solid ${T.line}; }
      .dsh-voice-panel .voice-hint { color: ${T.muted}; font-size: 12px; line-height: 1.65; }
      .dsh-voice-panel .voice-link { color: ${T.accent}; font: 13px ${T.sans}; padding: 2px 6px; cursor: pointer; background: transparent; border: 0; border-radius: 6px; }
      .dsh-voice-panel .voice-main { flex: 1; min-height: 0; overflow: auto; padding: 0 16px 16px; }
      .dsh-voice-panel .voice-main, .dsh-voice-panel [role=dialog] > div:nth-child(2) { overscroll-behavior: contain; }
      .dsh-voice-panel [role=dialog] { max-height: 100%; }
      .dsh-voice-panel .voice-drop { border: 1px dashed ${T.line2}; border-radius: 10px; text-align: center; padding: 20px 10px; background: ${T.card}; }
      .dsh-voice-panel .voice-drop[data-over=true] { background: ${T.accentSoft}; border-color: ${T.accent}; }
      .dsh-voice-panel .voice-links { display:grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 8px; margin: 14px 0; }
      .dsh-voice-panel .voice-links button { padding: 10px; background: ${T.card}; border: 1px solid ${T.line}; border-radius: 9px; }
      .dsh-voice-panel .voice-scene { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:4px; margin-bottom:12px; }
      .dsh-voice-panel .voice-scene button { font-size: 12px; padding: 4px 0; border-radius: 6px; cursor: pointer; color: ${T.muted}; background: ${T.card2}; border: 1px solid transparent; }
      .dsh-voice-panel .voice-scene button[aria-pressed=true] { color: ${T.accent}; background: ${T.accentSoft}; border-color: ${T.accent}; font-weight: 600; }
      @container (max-width: 350px) {
        .dsh-voice-panel .voice-scene { grid-template-columns:repeat(3,minmax(0,1fr)); }
        .dsh-voice-panel .voice-main { padding-inline: 10px; }
        .dsh-voice-panel .dsh-tab svg, .dsh-voice-panel .voice-links svg { display:none; }
      }
      @container (max-width: 285px) {
        .dsh-voice-panel .voice-links { grid-template-columns: 1fr; }
        .dsh-voice-panel .voice-actions { flex-wrap: wrap; }
      }
      .dsh-voice-panel button:focus { outline: none; }
      .dsh-voice-panel button:focus-visible, .dsh-voice-panel input:focus-visible,
      .dsh-voice-panel textarea:focus-visible, .dsh-voice-panel select:focus-visible {
        outline: 2px solid ${T.accent}; outline-offset: 1px;
      }
      .dsh-voice-panel input[type="range"] { accent-color: ${T.accent}; }
      .dsh-voice-panel ::selection { background: ${T.accentSoft}; }
      .dsh-voice-panel .dsh-tab, .dsh-voice-panel .dsh-seg { border: 0; }
    `

    const unwrap = (result) => {
      if (result && result.ok === false) throw new Error(result.error?.message ?? result.message ?? 'remote 调用失败')
      return result && result.ok === true && 'value' in result ? result.value : result
    }
    const fmtChars = (value) => {
      const n = Number(value) || 0
      if (n >= 10000) return `${Number((n / 10000).toFixed(1))} 万字`
      return `${n} 字`
    }
    const fmtTime = (value) => {
      if (!value) return '—'
      try { return new Date(value).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) } catch { return String(value) }
    }
    const bytesToBase64 = (bytes) => {
      let binary = ''
      const chunk = 0x8000
      for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
      return btoa(binary)
    }
    const modeName = (id) => ({ 'm-immersive': '沉浸', 'm-tight': '紧凑', 'm-restrained': '克制' }[id] ?? id)
    const roleName = (role) => (role === 'own' ? '我的' : '参考')
    const ruleStatusLabel = (status) => ({
      confirmed: '已确认', candidate: '待确认', rejected: '已忽略', stale: '已过期', disabled: '已停用',
    }[status] ?? status)

    const PATHS = {
      book: ['M4.5 5.5h5.2a2 2 0 0 1 2 2V19a2.6 2.6 0 0 0-2.6-2.2H4.5z', 'M19.5 5.5h-5.2a2 2 0 0 0-2 2V19a2.6 2.6 0 0 1 2.6-2.2h4.6z'],
      sliders: ['M4 7h9.5', 'M17.5 7H20', 'M4 17h2.5', 'M10.5 17H20', 'M15.5 5v4', 'M8.5 15v4'],
      spark: ['M12 3.5l1.7 4.9 4.9 1.7-4.9 1.7L12 16.7l-1.7-4.9L5.4 10l4.9-1.7z', 'M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z'],
      plus: ['M12 5v14', 'M5 12h14'],
      folder: ['M3.5 7.5h5.2l1.8 2H20.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z'],
      refresh: ['M20 12a8 8 0 1 1-2.4-5.7', 'M20 4.5V9h-4.5'],
      pen: ['M4.5 19.5l4.2-1 9.6-9.6-3.2-3.2-9.6 9.6z', 'M14.2 5.9l3.9 3.9'],
      check: ['M5 12.5l4.3 4.3L19 7'],
      alert: ['M12 4.5l8.5 15h-17z', 'M12 10.5v4', 'M12 17.2h.01'],
      close: ['M6 6l12 12', 'M18 6L6 18'],
      arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
      arrowLeft: ['M19 12H5', 'M11 6l-6 6 6 6'],
      link: ['M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2', 'M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2'],
      clock: ['M12 7v5l3 2', 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9z'],
      copy: ['M8 8h11v11H8z', 'M5 16V5h11'],
      trash: ['M4 7h16', 'M9 7V4.5h6V7', 'M6.5 7l1 13h9l1-13'],
      search: ['M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z', 'M20 20l-4-4'],
      file: ['M6 3.5h8l4 4V20H6z', 'M14 3.5V8h4'],
      history: ['M3.5 12a8.5 8.5 0 1 0 2.5-6', 'M3.5 4.5V10H9'],
    }

    function Icon({ name, size = 14, style }) {
      const paths = PATHS[name] ?? PATHS.spark
      return h('svg', {
        'aria-hidden': true, width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0, ...style },
      }, paths.map((d, index) => h('path', { key: index, d })))
    }

    function Btn({ children, primary, ghost, quiet, disabled, locked, onClick, title, style, type = 'button' }) {
      const base = {
        appearance: 'none', cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: T.sans,
        fontSize: 13, lineHeight: '18px', borderRadius: 7, padding: '8px 11px',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        border: `1px solid ${T.line2}`, background: 'transparent', color: T.ink,
        opacity: disabled ? 0.5 : 1, transition: 'opacity .15s ease, background .15s ease',
      }
      if (primary) Object.assign(base, { background: T.accent, borderColor: T.accent, color: T.accentInk })
      if (ghost) Object.assign(base, { background: T.card2 })
      if (quiet) Object.assign(base, { borderColor: 'transparent', background: 'transparent', color: T.muted, padding: '4px 6px' })
      return h('button', { type, onClick: locked ? undefined : onClick, disabled, 'aria-disabled': locked || undefined, title, style: { ...base, ...style } }, children)
    }

    function IconBtn({ icon, onClick, title, size = 14, style }) {
      return h('button', {
        type: 'button', onClick, title, 'aria-label': title,
        style: {
          appearance: 'none', cursor: 'pointer', width: 32, height: 32, borderRadius: 7,
          border: `1px solid ${T.line}`, background: 'transparent', color: T.muted,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ...style,
        },
      }, h(Icon, { name: icon, size }))
    }

    function Tag({ children, tone = 'line', style }) {
      const map = {
        line: { color: T.muted, borderColor: T.line2 },
        accent: { color: T.accent, borderColor: T.accent },
        mark: { color: T.mark, borderColor: T.mark },
        ok: { color: T.ok, borderColor: T.ok },
        muted: { color: T.muted, borderColor: T.line },
      }
      const toneStyle = map[tone] ?? map.line
      return h('span', {
        style: {
          display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, lineHeight: '14px',
          padding: '0 4px', border: `1px solid ${toneStyle.borderColor}`, color: toneStyle.color,
          borderRadius: 7, fontFamily: T.mono, letterSpacing: '.04em', whiteSpace: 'nowrap', ...style,
        },
      }, children)
    }

    function Mono({ children, style }) {
      return h('span', { style: { fontFamily: T.sans, fontSize: 12, color: T.muted, ...style } }, children)
    }

    function SectionHead({ title, action, onAction }) {
      return h('div', { className: 'voice-line', style: { margin: '16px 0 6px' } },
        h('strong', { style: { fontSize: 14, flex: 1 } }, title),
        onAction && action ? h('button', { type: 'button', className: 'voice-link', onClick: onAction }, action)
          : action ? h(Mono, null, action) : null)
    }

    function Card({ children, marked, style }) {
      return h('div', {
        style: {
          position: 'relative', background: T.card, border: `1px solid ${T.line}`, borderRadius: 7,
          padding: '11px 12px', ...style,
        },
      }, marked ? h('span', { style: { position: 'absolute', left: -1, top: 10, bottom: 10, width: 2, background: T.mark } }) : null, children)
    }

    function Empty({ icon = 'spark', title, lines = [], action, onAction }) {
      return h('div', { style: { textAlign: 'center', padding: '34px 16px', color: T.muted } },
        h('div', {
          style: {
            width: 34, height: 34, margin: '0 auto 10px', borderRadius: 7, display: 'grid', placeItems: 'center',
            border: `1px solid ${T.line}`, color: T.accent, background: T.card,
          },
        }, h(Icon, { name: icon, size: 17 })),
        h('div', { style: { fontFamily: T.sans, fontSize: 17, color: T.ink } }, title),
        lines.length ? h('div', { style: { fontSize: 12, lineHeight: 1.7, marginTop: 6 } }, lines.map((line, index) => h('div', { key: index }, line))) : null,
        action ? h('div', { style: { marginTop: 12 } }, h(Btn, { primary: true, onClick: onAction, style: { padding: '7px 14px' } }, action)) : null)
    }

    function Sheet({ kicker, title, onClose, children, footer }) {
      const ref = React.useRef(null)
      const closeRef = React.useRef(onClose)
      closeRef.current = onClose
      const focused = React.useRef(null)
      React.useLayoutEffect(() => {
        const node = ref.current
        if (node && document.activeElement === document.body && focused.current &&
          (focused.current.disabled || !focused.current.isConnected) && node.getClientRects().length) {
          node.focus({ preventScroll: true })
        }
      })
      React.useEffect(() => {
        const node = ref.current
        if (!node) return undefined
        const previous = document.activeElement
        const background = node.previousElementSibling
        if (background?.classList.contains('voice-base')) background.inert = true
        const focusables = () => Array.from(node.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'))
          .filter((element) => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length)
        const first = focusables()[0] ?? node
        if (first && typeof first.focus === 'function') first.focus()
        const onKeyDown = (event) => {
          if (event.isComposing || event.defaultPrevented || !node.getClientRects().length) return
          if (event.key === 'Escape') {
            event.stopPropagation()
            event.preventDefault()
            closeRef.current?.()
            return
          }
          if (event.key !== 'Tab') return
          const list = focusables()
          if (!list.length) return
          const index = list.indexOf(document.activeElement)
          if (event.shiftKey) {
            if (index <= 0) {
              event.preventDefault()
              list[list.length - 1].focus()
            }
          } else if (index < 0 || index === list.length - 1) {
            event.preventDefault()
            list[0].focus()
          }
        }
        node.addEventListener('keydown', onKeyDown)
        return () => {
          if (background?.classList.contains('voice-base')) background.inert = false
          node.removeEventListener('keydown', onKeyDown)
          if (previous?.isConnected && (document.activeElement === document.body || node.contains(document.activeElement))) previous.focus()
        }
      }, [])
      return h('div', {
        ref, tabIndex: -1,
        onFocusCapture: event => { focused.current = event.target },
        onBlurCapture: event => {
          if (event.relatedTarget || !event.target.disabled) return
          const node = event.currentTarget
          queueMicrotask(() => {
            if (document.activeElement === document.body && node.getClientRects().length) node.focus({ preventScroll: true })
          })
        },
        role: 'dialog',
        'aria-modal': 'false',
        'aria-label': title,
        style: {
          position: 'absolute', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column',
          background: T.bg, color: T.ink,
        },
      },
        h('div', { style: { padding: '15px 16px 0' } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
            h('div', { style: { flex: 1, minWidth: 0 } },
              h(Mono, null, kicker),
              h('div', { style: { fontFamily: T.sans, fontSize: 17, fontWeight: 600, letterSpacing: '.02em', marginTop: 3 } }, title)),
            onClose ? h(IconBtn, { icon: 'close', onClick: onClose, title: '关闭' }) : null),
          h('div', { style: { height: 1, background: T.line, marginTop: 11 } })),
        h('div', { style: { flex: 1, minHeight: 0, overflow: 'auto', padding: '12px 16px 16px' } }, children),
        footer ? h('div', { style: { borderTop: `1px solid ${T.line}`, padding: '9px 16px 11px', background: T.bg } }, footer) : null)
    }

    function Toast({ text }) {
      if (!text) return null
      return h('div', {
        role: 'status',
        'aria-live': 'polite',
        style: {
          position: 'absolute', left: 12, right: 12, bottom: 74, zIndex: 30, pointerEvents: 'none',
          background: T.ink, color: T.bg, fontSize: 13, lineHeight: 1.5, padding: '6px 9px',
          borderRadius: 7, boxShadow: '0 6px 20px rgba(0,0,0,.18)',
        },
      }, text)
    }

    // 最大余数法分配取整后的余量，界面和历史记录合计始终为 100%。
    function weightPercentages(values) {
      const total = values.reduce((sum, n) => sum + n, 0)
      if (!total) return values.map(() => 0)
      const raw = values.map(n => n * 100 / total)
      const result = raw.map(Math.floor)
      const order = raw.map((n, i) => ({ i, rest: n - result[i] })).sort((a, b) => b.rest - a.rest)
      const missing = 100 - result.reduce((sum, n) => sum + n, 0)
      for (const { i } of order.slice(0, missing)) result[i]++
      return result
    }

    function WeightEditor({ profile, onSave, saving }) {
      const [draft, setDraft] = React.useState(null)
      const current = draft ?? profile?.blend?.global ?? {}
      const modes = profile?.modes ?? []
      const percentages = weightPercentages(modes.map(mode => Number(current[mode.id]) || 0))
      const set = (id, value) => {
        const next = { ...current, [id]: Math.max(0, Number(value) || 0) }
        setDraft(next)
      }
      return h('div', null,
        modes.map((mode, index) => h('div', { key: mode.id, style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 5 } },
          h('span', { style: { width: 35, fontSize: 12, color: T.muted } }, mode.name),
          h('input', {
            type: 'range', 'aria-label': mode.name + '权重', min: 0, max: 100, step: 1, value: Math.round((Number(current[mode.id]) || 0) * 100),
            onChange: (event) => set(mode.id, Number(event.target.value) / 100),
            disabled: saving, style: { flex: 1, accentColor: T.accent, height: 24 },
          }),
          h(Mono, { style: { width: 32, textAlign: 'right', color: T.muted } }, `${percentages[index]}%`))),
        h('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: 7 } },
          h(Btn, { ghost: true, disabled: saving || !draft || !Object.values(current).some(Number), onClick: async () => { if (await onSave(current)) setDraft(null) }, style: { padding: '5px 9px', fontSize: 13 } }, saving ? '保存中…' : '保存权重')))
    }

    /* ════════════════════════════════════════════════════════════════════════
     * 2. Tabs
     * ════════════════════════════════════════════════════════════════════════ */
    function ShelfTab({ snap, onImport, onRemove, onMeasure, busy, onEvidence }) {
      const works = snap.works
      const capacity = snap.capacity ?? {}
      if (!works.length) return h('div', { style: { maxWidth: 480, margin: '24px auto 0' } },
        h(Card, { style: { padding: 20, borderRadius: 12 } },
          h('div', { style: { color: T.accent, marginBottom: 10 } }, h(Icon, { name: 'book', size: 28 })),
          h('strong', { style: { fontSize: 18 } }, '先选一部作品'),
          h('p', { style: { margin: '8px 0 16px', lineHeight: 1.8, color: T.muted } },
            '想保留自己的笔调，就导入旧稿。想研究别人的写法，就选参考作品。'),
          h(Btn, { primary: true, onClick: onImport, style: { width: '100%' } }, h(Icon, { name: 'plus', size: 16 }), '导入作品'),
          h('div', { className: 'voice-hint', style: { textAlign: 'center', marginTop: 8 } }, 'TXT 或 Markdown · 本地统计，不调用模型')),
        h('div', { style: { padding: '20px 12px' } },
          [['sliders', '建立文风档案', '看句长、节奏和对白比例，调整你想保留的写法。'],
           ['spark', '写前生成简报', '按场景整理写法，复制给写作助手。'],
           ['search', '写后对照一段', '定位可疑句子，自己判断要不要改。']].map(([icon, label, hint]) =>
            h('div', { key: label, style: { display: 'flex', gap: 12, marginBottom: 15 } },
              h(Icon, { name: icon, size: 18, style: { color: T.muted, marginTop: 2 } }),
              h('div', null, h('strong', null, label), h('div', { className: 'voice-hint', style: { marginTop: 3 } }, hint))))))
      return h('div', null,
        h('div', { className: 'voice-line', style: { margin: '12px 0' } },
          h('span', { style: { flex: 1 } }, works.length, ' 部作品 · ', fmtChars(capacity.chars)),
          h(Btn, { ghost: true, onClick: onImport, disabled: !!busy, style: { padding: '5px 10px' } }, h(Icon, { name: 'plus' }), '导入作品')),
        works.map(work => {
          const evidence = snap.sources?.find(s => s.workId === work.workId)?.evidenceCount ?? 0
          const measured = work.status === 'measured'
          return h(Card, { key: work.workId, style: { padding: '14px 14px 8px', borderRadius: 10, marginBottom: 10 } },
            h('div', { className: 'voice-line' },
              h(Icon, { name: 'book', size: 18, style: { color: T.accent } }),
              h('strong', { title: work.title, style: { flex: 1, fontSize: 15, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, work.title),
              h(Tag, { tone: work.sourceType === 'own' ? 'accent' : 'line' }, work.sourceType === 'own' ? '我的旧稿' : '参考作品')),
            h('div', { className: 'voice-hint', style: { marginTop: 6 } },
              work.chapters, ' 章 · ', fmtChars(work.chars), ' · ', h('span', { style: { color: measured ? T.ok : T.mark } }, measured ? '已统计' : '待统计')),
            h('div', { className: 'voice-line voice-actions', style: { borderTop: `1px solid ${T.line}`, marginTop: 10, paddingTop: 5 } },
              h(Btn, { quiet: true, disabled: !!busy, onClick: () => onMeasure([work.workId]) }, busy === work.workId ? '统计中…' : measured ? '重新统计' : '开始统计'),
              evidence ? h(Btn, { quiet: true, onClick: () => onEvidence({ workId: work.workId }), style: { color: T.accent } }, '证据 ', evidence) : null,
              h('span', { style: { flex: 1 } }),
              h(Btn, { quiet: true, disabled: !!busy, onClick: () => onRemove(work) }, '移除')))
        }),
        h('div', { className: 'voice-hint' }, '书架容量 ', works.length, ' / ', capacity.worksLimit ?? 20, ' 部 · ', fmtChars(capacity.chars), ' / ', fmtChars(capacity.charsLimit)),
        snap.profile && works.some(w => !snap.profile.sources.some(s => s.workId === w.workId))
          ? h('p', { className: 'voice-hint' }, '有作品尚未纳入当前档案。新增作品不会自动更新档案的统计区间。') : null)
    }

    function SourceMap({ sources, totalEvidence, onEvidence }) {
      if (!sources?.length) return null
      const max = Math.max(1, ...sources.map((source) => source.evidenceCount || 0))
      return h('div', null, sources.map((source) => h('div', {
        key: source.workId,
        style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 64px 28px', gap: 7, alignItems: 'center', padding: '6px 0', borderBottom: `1px solid ${T.line}` },
      },
        h('div', { style: { minWidth: 0 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: T.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
            `《${source.title}》`, h(Tag, { tone: source.role === 'own' ? 'mark' : 'line' }, roleName(source.role)),
            h(Mono, null, `${source.chapters ?? 0} 章`))),
        h('div', { style: { height: 5, background: T.card2, position: 'relative', overflow: 'hidden' } },
          h('i', { style: { position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.round(((source.evidenceCount || 0) / max) * 100)}%`, background: source.role === 'own' ? T.ok : T.accent, opacity: 0.8 } })),
        h(Mono, { style: { textAlign: 'right', color: T.muted } }, source.evidenceCount || 0))),
      h('div', { style: { display: 'flex', justifyContent: 'space-between', marginTop: 4 } },
        h(Mono, null, '条形按证据条数；不是权重'),
        h(Mono, null, `共 ${totalEvidence ?? 0} 条`)))
    }

    function ProfileTab({ snap, onSaveWeights, saving, onExtract, onEvidence, onHistory, onRules, onPersonas, onReader, onLearn, onImport }) {
      const profile = snap.profile
      const [expanded, setExpanded] = React.useState(false)
      if (!profile) return h(Empty, {
        icon: 'sliders', title: '建立你的文风档案',
        lines: snap.works.length
          ? ['从已统计的作品生成节奏区间和模板技法。', '点击下方按钮会建立并确认这份档案，不调用模型。']
          : ['先导入旧稿或参考作品。'],
        action: !snap.works.length ? '导入作品' : null, onAction: onImport,
      })
      const rules = profile.rules.filter(r => r.status === 'confirmed')
      const pending = profile.rules.filter(r => r.status === 'candidate').length
      return h('div', null,
        h(Card, { style: { marginTop: 14, padding: 14, borderRadius: 10 } },
          h('div', { className: 'voice-line', style: { flexWrap: 'wrap' } },
            h('strong', { style: { fontSize: 15, flex: 1 } }, profile.name || '文风档案'),
            h(Mono, null, 'v', profile.version),
            h(Tag, { tone: profile.status === 'confirmed' ? 'ok' : 'mark' }, profile.status === 'confirmed' ? '已确认' : '待确认')),
          h('div', { style: { margin: '10px 0', lineHeight: 1.8 } }, profile.identity?.summary ?? '还没有总则。'),
          h('div', { className: 'voice-line', style: { flexWrap: 'wrap' } },
            profile.provisional ? h(Tag, { tone: 'mark' }, '低置信') : null,
            h(Mono, null, profile.sources.length, ' 部来源 · ', rules.length, ' 条技法 · ', profile.evidenceCount, ' 条证据'))),
        pending ? h('button', { type: 'button', className: 'voice-row', onClick: onLearn, style: { color: T.accent } },
          h(Icon, { name: 'spark' }), h('span', { style: { flex: 1 } }, pending, ' 条技法等你确认'), h(Icon, { name: 'arrow' })) : null,
        h('div', { className: 'voice-links' },
          [['规则包','sliders',onRules],['人物卡','book',onPersonas],['读者偏好','spark',onReader],['版本记录','history',onHistory]].map(([title,icon,open]) =>
            h('button', { key: title, type: 'button', onClick: open, className: 'voice-row' }, h(Icon, { name: icon, size: 16, style: { color: T.accent } }), title))),
        h(SectionHead, { title: '模式权重' }),
        h(WeightEditor, { key: `${profile.id}/${profile.revision}`, profile, onSave: onSaveWeights, saving }),
        h(SectionHead, { title: '已确认技法', action: '从作品提取', onAction: onExtract }),
        h('div', { className: 'voice-hint' }, '提取会调用模型。点开技法可查看写法和原文证据。'),
        rules.slice(0, expanded ? rules.length : 5).map(rule =>
          h('button', { key: rule.id, type: 'button', className: 'voice-row', onClick: () => onEvidence({ ruleId: rule.id }) },
            h('span', { style: { flex: 1 } }, rule.title),
            h(Mono, null, rule.evidence ? '证据 ' + rule.evidence : '无引文'), h(Icon, { name: 'arrow' }))),
        rules.length > 5 ? h('button', { type: 'button', className: 'voice-link', 'aria-expanded': expanded, onClick: () => setExpanded(!expanded) },
          expanded ? '收起' : '查看全部 ' + rules.length + ' 条') : null,
        h(SectionHead, { title: '来源与证据', action: '查看全部', onAction: () => onEvidence({}) }),
        h(SourceMap, { sources: snap.sources, totalEvidence: profile.evidenceCount }))
    }

    function LearnTab({ snap, onAccept, onReject, onSetRule, onHistory, onEvidence, busy }) {
      const pending = snap?.pending ?? []
      const [limit, setLimit] = React.useState(6)
      const history = snap?.history ?? []
      const rules = (snap?.profile?.rules ?? []).filter(rule => rule.status === 'candidate')
      return h('div', null,
        h(SectionHead, { title: '待确认技法', action: String(rules.length) }),
        rules.length ? rules.map(rule => h(Card, { key: rule.id, style: { marginBottom: 10, padding: 14, borderRadius: 10 } },
          h('div', { className: 'voice-line' },
            h('strong', { style: { flex: 1, fontSize: 15 } }, rule.title),
            h(Tag, { tone: 'accent' }, rule.scope?.map(s => SCENE_LABEL[s] ?? s).join(' / ') || '通用')),
          h('div', { style: { margin: '8px 0', lineHeight: 1.8 } }, rule.instruction),
          rule.evidenceItems?.length ? h('div', { style: { borderLeft: `3px solid ${T.line2}`, padding: '5px 10px', margin: '10px 0', color: T.muted } },
            h('div', { style: { fontFamily: T.serif, fontSize: 14, lineHeight: 1.8 } }, '“', rule.evidenceItems[0].quote, '”'),
            h('div', { className: 'voice-line', style: { flexWrap: 'wrap' } },
              h(Mono, { style: { flex: 1 } }, snap.sources.find(s => s.workId === rule.evidenceItems[0].workId)?.title ?? '未匹配', rule.evidenceItems[0].chapter ? ' · 第 ' + rule.evidenceItems[0].chapter + ' 章' : ''),
              h('button', { type: 'button', className: 'voice-link', onClick: () => onEvidence({ ruleId: rule.id }) }, '查看证据'))) : h('p', { className: 'voice-hint' }, '没有原文引文，请核对后再确认。'),
          rule.counterexamples ? h('p', { style: { color: T.mark } }, '另有 ', rule.counterexamples, ' 条反例，请一并核对。') : null,
          h('div', { className: 'voice-line' },
            h(Btn, { primary: true, disabled: !!busy, onClick: () => onSetRule(rule, 'confirmed') }, h(Icon, { name: 'check' }), '确认技法'),
            h(Btn, { quiet: true, disabled: !!busy, onClick: () => onSetRule(rule, 'rejected') }, '忽略技法'))))
          : h('div', { className: 'voice-hint' }, '暂无待确认技法。从档案页提取后，在这里逐条核对原文。'),
        h(SectionHead, { title: '反馈候选', action: String(pending.length) }),
        pending.length ? pending.slice(0, limit).map((candidate) => h(Card, { key: candidate.id, marked: true, style: { marginBottom: 7 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h(Mono, null, candidate.kind === 'like' ? 'L3 · 正向' : 'L3 · 改稿'),
            h(Tag, { tone: 'line' }, `支持 ${candidate.supports ?? 1} 次`)),
          h('div', { style: { fontSize: 13, lineHeight: 1.65, color: T.ink, marginTop: 6 } }, candidate.text),
          h('div', { style: { display: 'flex', gap: 6, marginTop: 8 } },
            h(Btn, { primary: true, disabled: !!busy, onClick: () => onAccept(candidate), style: { flex: 1, padding: '5px 8px', fontSize: 13 } }, '确认，写进档案'),
            h(Btn, { ghost: true, disabled: !!busy, onClick: () => onReject(candidate), style: { padding: '5px 8px', fontSize: 13 } }, '忽略'))))
          : h('div', { style: { fontSize: 12, color: T.muted, padding: '6px 0 2px' } }, '相同场景下重复的反馈会在汇总后成为候选，等你确认。'),
        pending.length > limit ? h(Btn, { ghost: true, onClick: () => setLimit(limit + 6) }, '查看更多反馈') : null,
        h(SectionHead, { kicker: 'Versions', title: '版本记录', action: '查看', onAction: onHistory }),
        history.slice(0, 4).map((item) => h('div', { key: `${item.version}-${item.revision ?? 'x'}`, style: { display: 'flex', gap: 8, padding: '7px 0', borderBottom: `1px solid ${T.line}` } },
          h('i', { style: { width: 5, height: 5, borderRadius: 99, background: item.current ? T.ok : T.muted, marginTop: 5 } }),
          h('div', { style: { flex: 1, minWidth: 0 } },
            h('div', { style: { fontSize: 13, color: T.ink } }, `v${item.version} · ${ACTION_LABEL[item.action] ?? item.action ?? '写档案'}`),
            h(Mono, null, `${fmtTime(item.at)}${item.restoredFrom ? ` · 恢复自${Number.isInteger(item.restoredFrom) ? '修订 ' : '版本 '}${item.restoredFrom}` : ''}`)),
          h(Mono, { style: { color: item.current ? T.ok : T.muted } }, item.current ? '当前' : ''))),
        h(SectionHead, { kicker: 'Recent', title: '最近', action: null }),
        (snap?.feedback ?? []).slice(0, 4).map((event) => h('div', { key: event.id, style: { display: 'flex', gap: 7, padding: '6px 0', borderBottom: `1px solid ${T.line}`, fontSize: 12, color: T.muted } },
          h(Icon, { name: 'clock', size: 12, style: { color: T.muted, marginTop: 1 } }),
          h('span', { style: { flex: 1 } }, event.text || event.kind),
          h(Mono, null, fmtTime(event.at)))),
        !pending.length && !(snap?.feedback ?? []).length ? h('div', { style: { fontSize: 12, color: T.muted, padding: '6px 0' } }, '还没有反馈记录。') : null)
    }

    /* ════════════════════════════════════════════════════════════════════════
     * 3. Sheets
     * ════════════════════════════════════════════════════════════════════════ */
    function ReaderSheet({ snap, onClose, remote, sessionId, onChanged, onToast }) {
      const enabled = snap?.reader?.enabled === true
      const items = snap?.reader?.items ?? []
      const works = snap?.works ?? []
      const [workId, setWorkId] = React.useState(works[0]?.workId ?? '')
      const [chapter, setChapter] = React.useState('1')
      const [chapterData, setChapterData] = React.useState(null)
      const [chapterBusy, setChapterBusy] = React.useState(false)
      const [selected, setSelected] = React.useState(null)
      const loadSeq = React.useRef(0)
      const [polarity, setPolarity] = React.useState('like')
      const [strength, setStrength] = React.useState(5)
      const [reader, setReader] = React.useState('')
      const [busy, setBusy] = React.useState(false)

      const paragraphs = React.useMemo(() => {
        const text = chapterData?.text ?? ''
        const out = []
        let cursor = 0
        for (const line of text.split('\n')) {
          const trimmed = line.trim()
          const lineStart = cursor + Math.max(0, line.indexOf(trimmed))
          cursor += line.length + 1
          if (trimmed.length < 4) continue
          const chunks = trimmed.length <= 200
            ? [trimmed]
            : (trimmed.match(/[^。！？!?…]{1,199}[。！？!?…]?/g) ?? [trimmed]).filter((chunk) => chunk.trim().length >= 4)
          let local = 0
          for (const chunk of chunks) {
            const at = trimmed.indexOf(chunk, local)
            const start = lineStart + (at >= 0 ? at : local)
            out.push({ text: chunk, start })
            local = (at >= 0 ? at : local) + chunk.length
          }
        }
        return out.slice(0, 200)
      }, [chapterData])

      const loadChapter = async () => {
        if (!workId) {
          onToast?.('先选作品')
          return
        }
        const seq = loadSeq.current + 1
        loadSeq.current = seq
        const requestedChapter = Number(chapter)
        if (!Number.isInteger(requestedChapter) || requestedChapter < 1) {
          setChapterBusy(false)
          onToast('请输入有效的章节序号。')
          return
        }
        setChapterBusy(true)
        try {
          const data = await remote.chapterText(sessionId, {
            book: snap?.book, workId, chapter: requestedChapter,
          }).then(unwrap)
          if (loadSeq.current !== seq) return
          setChapterData(data)
          setSelected(null)
        } catch (cause) {
          if (loadSeq.current === seq) onToast?.(String(cause?.message ?? cause))
        } finally {
          if (loadSeq.current === seq) setChapterBusy(false)
        }
      }

      const toggle = async () => {
        setBusy(true)
        try {
          await remote.readerToggle(sessionId, { book: snap?.book, on: !enabled }).then(unwrap)
          await onChanged?.()
          onToast?.(enabled ? '读者偏好已关' : '读者偏好已开')
        } catch (cause) {
          onToast?.(String(cause?.message ?? cause))
        } finally {
          setBusy(false)
        }
      }

      const record = async () => {
        if (!selected) {
          onToast?.('先在章节里点一段作为引用')
          return
        }
        const targetChapter = Number(chapterData?.chapter) || Number(chapter) || 1
        setBusy(true)
        try {
          await remote.readerRecord(sessionId, {
            book: snap?.book, workId, chapter: targetChapter,
            quote: selected.text, start: selected.start,
            polarity, strength, reader: reader.trim() || undefined,
          }).then(unwrap)
          setSelected(null)
          await onChanged?.()
          onToast?.('读者评分已记录，待作者确认')
        } catch (cause) {
          onToast?.(String(cause?.message ?? cause))
        } finally {
          setBusy(false)
        }
      }

      const decide = async (item, status) => {
        setBusy(true)
        try {
          await remote.readerDecide(sessionId, { book: snap?.book, ids: [item.id], status }).then(unwrap)
          await onChanged?.()
          onToast?.(status === 'confirmed' ? '已确认这条读者偏好' : '已拒绝')
        } catch (cause) {
          onToast?.(String(cause?.message ?? cause))
        } finally {
          setBusy(false)
        }
      }

      const selectStyle = { width: '100%', background: T.card, color: T.ink, border: `1px solid ${T.line}`, borderRadius: 7, padding: '6px 7px', fontFamily: T.sans, fontSize: 13 }
      return h(Sheet, {
        kicker: 'Reader', title: '读者偏好', onClose,
        footer: h(Btn, { ghost: true, onClick: onClose, style: { width: '100%' } }, '回到档案'),
      },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, margin: '2px 0 8px' } },
          h('div', { style: { flex: 1, fontSize: 12, lineHeight: 1.55, color: T.muted } },
            '开启后，只有你确认的偏好会进入写作简报。星级代表读者喜好。'),
          h(Btn, { quiet: true, onClick: toggle, disabled: busy, style: { fontSize: 12 } }, enabled ? '停用偏好' : '开启偏好')),
        works.length ? h(Card, { style: { marginBottom: 9 } },
          h('div', { style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 48px 76px', gap: 6 } },
            h('select', {
              value: workId, 'aria-label': '读者引用作品',
              onChange: (event) => { loadSeq.current += 1; setChapterBusy(false); setWorkId(event.target.value); setChapterData(null); setSelected(null) },
              style: selectStyle,
            }, works.map((work) => h('option', { key: work.workId, value: work.workId }, work.title))),
            h('input', { value: chapter, 'aria-label': '读者引用章号', onChange: (event) => { loadSeq.current += 1; setChapterBusy(false); setChapter(event.target.value); setChapterData(null); setSelected(null) }, inputMode: 'numeric', style: selectStyle, placeholder: '章' }),
            h(Btn, { ghost: true, onClick: loadChapter, disabled: chapterBusy, style: { padding: '5px 6px', fontSize: 12 } }, chapterBusy ? '载入…' : '载入本章')),
          chapterData ? h('div', null,
            h('div', { style: { fontSize: 12, color: T.muted, marginTop: 6 } },
              `${chapterData.chapterTitle ?? ''} · 点一段作为引用（记录章节和原文位置）`),
            h('div', {
              style: { maxHeight: 210, overflow: 'auto', border: `1px solid ${T.line}`, background: T.bg, marginTop: 5 },
            }, paragraphs.length ? paragraphs.map((paragraph) => h('button', {
              key: paragraph.start,
              type: 'button',
              onClick: () => setSelected(paragraph),
              style: {
                display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer',
                appearance: 'none', border: 0, borderLeft: `2px solid ${selected?.start === paragraph.start ? T.mark : 'transparent'}`,
                background: selected?.start === paragraph.start ? T.accentSoft : 'transparent',
                padding: '5px 8px', fontFamily: T.sans, fontSize: 12, lineHeight: 1.6, color: T.ink,
              },
            }, paragraph.text)) : h('div', { style: { padding: 8, fontSize: 12, color: T.muted } }, '这一章没有可引用的段落。')),
            selected ? h('div', { style: { marginTop: 6, padding: '6px 8px', background: T.card2, borderLeft: `2px solid ${T.mark}`, fontSize: 12, lineHeight: 1.6, color: T.ink } },
              `已选：「${selected.text.slice(0, 80)}${selected.text.length > 80 ? '…' : ''}」`) : h('div', { style: { marginTop: 5, fontSize: 12, color: T.muted } }, '还没有选段落。')) : h('div', { style: { marginTop: 6, fontSize: 12, color: T.muted } }, '选作品和章后点「载入本章」，就能从原文里选喜欢/不喜欢的段落。'),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 4, marginTop: 7 } },
            [1, 2, 3, 4, 5].map((value) => h('button', {
              key: value,
              type: 'button',
              'aria-label': `${value} 星`,
              onClick: () => setStrength(value),
              style: {
                appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer',
                padding: 0, fontSize: 19, lineHeight: 1, color: value <= strength ? T.mark : T.line2,
              },
            }, value <= strength ? '★' : '☆')),
            h(Mono, { style: { marginLeft: 4 } }, `${strength}/5`)),
          h('div', { style: { display: 'flex', gap: 6, marginTop: 6, alignItems: 'center', flexWrap: 'wrap' } },
            h(Btn, { primary: polarity === 'like', ghost: polarity !== 'like', onClick: () => setPolarity('like'), style: { flex: 1, padding: '4px 7px', fontSize: 12 } }, '喜欢'),
            h(Btn, { primary: polarity === 'dislike', ghost: polarity !== 'dislike', onClick: () => setPolarity('dislike'), style: { flex: 1, padding: '4px 7px', fontSize: 12 } }, '不喜欢'),
            h('input', { value: reader, onChange: (event) => setReader(event.target.value), style: { ...selectStyle, width: 92, flex: '0 0 92px' }, placeholder: '读者（可空）' })),
          h(Btn, { primary: true, onClick: record, disabled: busy || !selected, style: { width: '100%', marginTop: 7, padding: '6px 8px' } }, busy ? '保存中…' : '记录这条评分')) : h('div', { style: { fontSize: 12, color: T.muted, padding: '4px 0 8px' } }, '先导入作品，读者才能引用。'),
        h(SectionHead, { kicker: 'Signals', title: '已记录', action: String(items.length), onAction: null }),
        items.length ? items.map((item) => h(Card, { key: item.id, style: { marginBottom: 6 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h(Tag, { tone: item.status === 'confirmed' ? 'ok' : item.status === 'rejected' ? 'muted' : 'mark' },
              item.status === 'confirmed' ? '已确认' : item.status === 'rejected' ? '已拒绝' : '待确认'),
            h(Mono, null, `${item.polarity === 'like' ? '喜欢' : item.polarity === 'dislike' ? '不喜欢' : '偏好未知'} · ${item.strength} 星 · 第 ${item.chapter} 章`)),
          h('div', { style: { fontSize: 12, lineHeight: 1.6, color: T.ink, marginTop: 5 } }, `「${item.quote}」`),
          item.status === 'pending' ? h('div', { style: { display: 'flex', gap: 6, marginTop: 7 } },
            h(Btn, { primary: true, onClick: () => decide(item, 'confirmed'), disabled: busy, style: { flex: 1, padding: '4px 7px', fontSize: 12 } }, '确认进简报'),
            h(Btn, { ghost: true, onClick: () => decide(item, 'rejected'), disabled: busy, style: { padding: '4px 7px', fontSize: 12 } }, '拒绝')) : null))
          : h('div', { style: { fontSize: 12, color: T.muted, padding: '4px 0' } }, '还没有读者评分。'))
    }

    function PersonaSheet({ snap, onClose, remote, sessionId, onChanged, onToast }) {
      const personas = snap?.personas ?? []
      const [saving, setSaving] = React.useState(null)
      const [detail, setDetail] = React.useState(null)
      const [detailBusy, setDetailBusy] = React.useState(null)
      const fieldLabel = { personality: '性格', values: '价值取向', decision: '决策方式', relationship: '关系脚本', stress: '压力反应', behavior: '行为倾向', taboo: '禁忌' }
      const channelLabel = { narration: '叙述', inner: '内心', action: '行动', choice: '选择', dialogue: '对白' }
      const openDetail = async (persona) => {
        setDetailBusy(persona.personaId)
        try {
          const result = await remote.personaDetail(sessionId, { book: snap?.book, personaId: persona.personaId }).then(unwrap)
          setDetail(result.persona)
        } catch (cause) {
          onToast?.(String(cause?.message ?? cause))
        } finally {
          setDetailBusy(null)
        }
      }
      const decide = async (persona, status) => {
        setSaving(persona.personaId)
        try {
          await remote.setPersonaStatus(sessionId, { book: snap?.book, personaId: persona.personaId, status }).then(unwrap)
          setDetail(null)
          await onChanged?.()
          onToast?.(status === 'confirmed' ? `已确认「${persona.name}」` : `已拒绝「${persona.name}」`)
        } catch (cause) {
          onToast?.(String(cause?.message ?? cause))
        } finally {
          setSaving(null)
        }
      }
      return h(Sheet, {
        kicker: 'Personas', title: '人物卡', onClose,
        footer: h(Btn, { ghost: true, onClick: onClose, style: { width: '100%' } }, '回到档案'),
      },
        h('div', { style: { fontSize: 12, lineHeight: 1.65, color: T.muted, padding: '2px 0 8px' } },
          '人物卡默认是 candidate；作者确认后才会进 getPersonaBrief 和 beat 的 personaText。全部对白证据不能确认。'),
        detail ? h(Card, { marked: true, style: { marginBottom: 8 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h('div', { style: { flex: 1, fontSize: 13, fontWeight: 600, color: T.ink } }, `${detail.name} · 主张与证据`),
            h(Btn, { quiet: true, onClick: () => setDetail(null), style: { fontSize: 12 } }, '收起')),
          (detail.claims ?? []).map((claim) => h('div', { key: claim.id, style: { marginTop: 8, borderTop: `1px solid ${T.line}`, paddingTop: 7 } },
            h(Mono, null, `${fieldLabel[claim.field] ?? claim.field}${claim.confidence != null ? ` · 置信 ${claim.confidence}` : ''}`),
            h('div', { style: { fontSize: 13, lineHeight: 1.6, color: T.ink, marginTop: 3 } }, claim.text),
            claim.situation ? h('div', { style: { fontSize: 12, color: T.muted, marginTop: 2 } }, `情境：${claim.situation}`) : null,
            (claim.evidence ?? []).map((item, index) => h('div', { key: index, style: { fontSize: 12, lineHeight: 1.55, color: T.muted, marginTop: 3 } },
              `第 ${item.chapter} 章 · ${channelLabel[item.channel] ?? item.channel}：「${item.quote}」`)),
            (claim.counterEvidence ?? []).length ? h('div', { style: { fontSize: 12, lineHeight: 1.55, color: T.mark, marginTop: 3 } },
              `反例：${claim.counterEvidence.map((item) => `第 ${item.chapter} 章「${item.quote}」`).join('；')}`) : null)))
          : null,
        personas.length ? personas.map((persona) => h(Card, { key: persona.personaId, style: { marginBottom: 7 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h('div', { style: { flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600, color: T.ink } }, persona.name),
            h(Tag, { tone: persona.status === 'confirmed' ? 'ok' : persona.status === 'rejected' ? 'muted' : 'mark' },
              persona.status === 'confirmed' ? '已确认' : persona.status === 'rejected' ? '已拒绝' : '候选')),
          h(Mono, { style: { marginTop: 5, display: 'block' } },
            `${persona.claims} 条主张 · ${persona.workId} · v${persona.revision}`),
          h('div', { style: { display: 'flex', gap: 6, marginTop: 8 } },
            h(Btn, { quiet: true, disabled: !!detailBusy, onClick: () => openDetail(persona), style: { fontSize: 12 } },
              detailBusy === persona.personaId ? '读取中…' : '看主张/证据'),
            persona.status !== 'confirmed' ? h(Btn, {
              primary: true, disabled: !!saving, onClick: () => decide(persona, 'confirmed'),
              style: { flex: 1, padding: '5px 8px', fontSize: 13 },
            }, saving === persona.personaId ? '保存中…' : '确认人物卡') : null,
            persona.status !== 'rejected' ? h(Btn, {
              ghost: true, disabled: !!saving, onClick: () => decide(persona, 'rejected'),
              style: { padding: '5px 8px', fontSize: 13 },
            }, persona.status === 'confirmed' ? '撤销确认' : '拒绝') : null)))
          : h(Empty, { icon: 'book', title: '还没有人物卡', lines: ['先在对话里用 voice_persona extract 或 propose 生成候选。'] }))
    }

    function RulesSheet({ snap, onClose, remote, sessionId, onChanged, onToast }) {
      const packs = snap?.packs ?? []
      const enabled = new Set(snap?.enabledPacks ?? [])
      const [saving, setSaving] = React.useState(null)
      const togglePack = async (pack) => {
        if (saving) return
        const next = enabled.has(pack.id)
          ? [...enabled].filter((id) => id !== pack.id)
          : [...enabled, pack.id]
        setSaving(pack.id)
        try {
          await remote.setRulePacks(sessionId, { book: snap?.book, packs: next }).then(unwrap)
          await onChanged?.()
          onToast?.(enabled.has(pack.id) ? `已关闭「${pack.title}」` : `已启用「${pack.title}」`)
        } catch (cause) {
          onToast?.(String(cause?.message ?? cause))
        } finally {
          setSaving(null)
        }
      }
      return h(Sheet, {
        kicker: 'Rules', title: '规则包与许可', onClose,
        footer: h(Btn, { ghost: true, onClick: onClose, style: { width: '100%' } }, '回到档案'),
      },
        h('div', { style: { fontSize: 12, lineHeight: 1.65, color: T.muted, padding: '2px 0 8px' } },
          '规则包默认关闭，启用后会在写后检查中标出对应的句子。来源与许可见 THIRD_PARTY_NOTICES.md。'),
        packs.length ? packs.map((pack) => h(Card, { key: pack.id, style: { marginBottom: 7 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h('div', { style: { flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600, color: T.ink } }, pack.title),
            h(Btn, {
              quiet: true, disabled: Boolean(saving), onClick: () => togglePack(pack),
              style: { fontSize: 12, padding: '3px 7px', color: enabled.has(pack.id) ? T.mark : T.accent },
            }, saving === pack.id ? '保存中…' : (enabled.has(pack.id) ? '停用' : '启用'))),
          h(Mono, { style: { marginTop: 5, display: 'block' } },
            `${pack.ruleCount} 条 · ${pack.license} · ${pack.source?.project ?? '内置'} ${pack.source?.version ?? ''}`.trim()),
          h('div', { style: { fontSize: 12, lineHeight: 1.6, color: T.muted, marginTop: 4 } },
            pack.defaultEnabled ? '默认开' : '默认关闭')))
          : h(Empty, { icon: 'sliders', title: '还没有规则包', lines: ['内置规则包随插件发布；这里是只读清单。'] }))
    }

    function EvidenceSheet({ snap, filter, onClose, remote, sessionId, onToast }) {
      const [checks, setChecks] = React.useState({})
      const [checking, setChecking] = React.useState(null)
      const profile = snap?.profile
      const rules = profile?.rules ?? []
      const selected = filter?.ruleId ? rules.find((rule) => rule.id === filter.ruleId) : null
      const workId = filter?.workId ?? null
      const work = (snap?.sources ?? []).find((source) => source.workId === workId)
      const list = selected ? [selected] : rules.filter((rule) => !workId || [...(rule.evidenceItems ?? []), ...(rule.counterEvidenceItems ?? [])].some((item) => item.workId === workId))
      const verify = async (key, item) => {
        setChecking(key)
        try {
          const result = await remote.verifyEvidence(sessionId, { workId: item.workId, chapter: item.chapter, quote: item.quote, hash: item.hash }).then(unwrap)
          setChecks((previous) => ({ ...previous, [key]: result }))
        } catch (error) {
          onToast(String(error?.message ?? error))
        } finally {
          setChecking(null)
        }
      }
      return h(Sheet, {
        kicker: work ? 'Evidence · 来源地图' : 'Evidence · 来源与证据',
        title: selected ? selected.title : work ? `《${work.title}》` : '来源与证据',
        onClose,
        footer: h(Btn, { ghost: true, onClick: onClose, style: { width: '100%' } }, '返回'),
      },
        h('div', { style: { fontSize: 12, lineHeight: 1.7, color: T.muted, marginBottom: 10 } },
          '可核对引文是否仍在原章节。模板和手工技法可能没有引文。'),
        list.length ? list.map((rule) => h('div', { key: rule.id, style: { marginBottom: 12 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h(Tag, { tone: rule.status === 'confirmed' ? 'ok' : 'mark' }, ruleStatusLabel(rule.status)),
            h('div', { style: { fontSize: 13, fontWeight: 600 } }, rule.title),
            h('span', { style: { flex: 1 } }),
            h(Mono, null, `${(rule.evidenceItems ?? []).length} 条`)),
          h('div', { style: { fontSize: 13, lineHeight: 1.75, marginTop: 6 } }, rule.instruction),
          [...(rule.evidenceItems ?? []), ...(rule.counterEvidenceItems ?? [])].filter((item) => !workId || item.workId === workId).map((item, index) => {
            const source = (snap?.sources ?? []).find((entry) => entry.workId === item.workId)
            return h(Card, { key: `${rule.id}-${index}`, style: { marginTop: 6, padding: '9px 10px' } },
              h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 } },
                item.role === 'counter' ? h(Tag, { tone: 'mark' }, '反例') : null,
                h(Mono, null, source ? `《${source.title}》` : '未匹配'),
                h(Mono, null, item.chapter ? `第 ${item.chapter} 章` : '章节未知'),
                h('span', { style: { flex: 1 } }),
                h(Mono, { style: { color: item.hash ? T.muted : T.mark } }, item.hash ? `hash ${String(item.hash).slice(0, 10)}` : '无 hash')),
              h('div', { style: { fontFamily: T.serif, fontSize: 13, lineHeight: 1.8, color: T.ink } }, `「${item.quote}」`),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 } },
                h('div', { style: { flex: 1, fontSize: 12, color: T.muted, lineHeight: 1.6 } },
                  item.workId
                    ? (checks[`${rule.id}-${index}`]
                      ? (checks[`${rule.id}-${index}`].found ? '已回查：原文命中' : `未找到原文${checks[`${rule.id}-${index}`].hashMatch === false ? '，hash 不一致' : '，标 stale'}`)
                      : '来自当前书架；可回查原文')
                    : '旧证据没有 workId：无法定位，标未匹配，不补猜。'),
                item.workId ? h(Btn, {
                  quiet: true, locked: !!checking,
                  onClick: () => verify(`${rule.id}-${index}`, item),
                  style: { fontSize: 12, color: checks[`${rule.id}-${index}`]?.found ? T.ok : T.accent },
                }, checking === `${rule.id}-${index}` ? '回查中…' : '回查') : null))
          }))) : h(Empty, { icon: 'link', title: '还没有可回查的证据', lines: ['从作品提取技法后，可在这里核对原文。'] }))
    }

    function TimelineSheet({ snap, onClose }) {
      const history = snap?.history ?? []
      return h(Sheet, {
        kicker: 'Timeline · 档案时间线', title: '档案为什么变成现在这样', onClose,
        footer: h('div', { style: { fontSize: 12, color: T.muted, textAlign: 'center' } }, '在对话中用 voice_profile rollback 回滚到指定版本。'),
      },
        history.length ? history.map((item) => h('div', { key: `${item.version}-${item.revision ?? 'x'}`, style: { padding: '8px 0', borderBottom: `1px solid ${T.line}` } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h('span', { style: { fontFamily: T.mono, fontSize: 13, color: item.current ? T.ok : T.ink } }, `v${item.version}`),
            h(Tag, { tone: item.current ? 'ok' : 'line' }, (item.current ? '当前 · ' : '') + (ACTION_LABEL[item.action] ?? item.action ?? '写档案')),
            h('span', { style: { flex: 1 } }),
            h(Mono, null, `rev ${item.revision ?? '未知'}`)),
          h(Mono, { style: { display: 'block', marginTop: 2 } }, `${fmtTime(item.at)}${item.restoredFrom ? ` · 恢复自 v${item.restoredFrom}` : ''}`),
          (item.changes ?? []).map((change, index) => h('div', { key: index, style: { fontSize: 12, color: T.muted, marginTop: 3 } }, `· ${change.text}`)),
          !(item.changes ?? []).length && !item.current ? h('div', { style: { fontSize: 12, color: T.muted, marginTop: 3 } }, '（没有可比较的变更）') : null))
          : h(Empty, { icon: 'history', title: '还没有版本记录', lines: ['确认档案、改权重、加技法都会留下快照。'] }))
    }

    function MirrorBand({ row }) {
      const value = Number(row.value)
      const band = row.band
      if (!Array.isArray(band)) {
        return h('div', { style: { marginTop: 8, fontSize: 12, color: T.muted } }, `${row.label}：档案里没有区间`)
      }
      const lo = Math.min(band[0], value)
      const hi = Math.max(band[1], value)
      const span = Math.max(0.0001, hi - lo)
      const left = ((band[0] - lo) / span) * 100
      const width = ((band[1] - band[0]) / span) * 100
      const mark = ((value - lo) / span) * 100
      const outside = row.direction === 'low' || row.direction === 'high'
      const length = row.metric === 'sentenceMean' || row.metric === 'paragraphMean'
      const direction = row.direction === 'low' ? (length ? '偏短' : '偏低') : (length ? '偏长' : '偏高')
      return h('div', { style: { marginTop: 9 } },
        h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 6 } },
          h('span', { style: { fontSize: 13, color: T.ink } }, row.label),
          h(Mono, { style: { marginLeft: 'auto', color: outside ? T.mark : T.muted } },
            `${value} · 区间 ${band[0]}–${band[1]} · ${outside ? direction : '区间内'}`)),
        h('div', { style: { height: 12, position: 'relative', marginTop: 4, borderBottom: `1px solid ${T.line}` } },
          h('span', { style: { position: 'absolute', left: `${left}%`, width: `${width}%`, top: 4, height: 5, background: T.accentSoft, borderLeft: `1px solid ${T.accent}`, borderRight: `1px solid ${T.accent}` } }),
          h('span', { style: { position: 'absolute', left: `${mark}%`, top: 0, width: 2, height: 10, background: T.mark } })))
    }

    function Scenes({ scene, choose }) {
      return h('div', { className: 'voice-scene', role: 'group', 'aria-label': '场景' },
        SCENE_ORDER.map(item => h('button', {
          key: item, type: 'button', title: item, 'aria-pressed': scene === item, onClick: () => choose(item),
        }, SCENE_LABEL[item])))
    }

    function MirrorSheet({ remote, sessionId, snap, onClose, onToast }) {
      const [text, setText] = React.useState('')
      const [scene, setScene] = React.useState('悬疑对峙')
      const [result, setResult] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const works = snap?.works ?? []
      const [workId, setWorkId] = React.useState(works[0]?.workId ?? '')
      const [chapter, setChapter] = React.useState(1)
      const [loadingChapter, setLoadingChapter] = React.useState(false)
      const sequence = React.useRef(0)
      const invalidate = () => {
        sequence.current++
        setLoadingChapter(false)
        setBusy(false)
        setResult(null)
      }
      const [shown, setShown] = React.useState(8)
      const editor = React.useRef(null)
      const locate = ({ start, end }) => {
        const input = editor.current
        if (!input || input.value !== text || !Number.isInteger(start) || !Number.isInteger(end) ||
          start < 0 || end <= start || end > text.length) {
          onToast('文本已变化，请重新对照。')
          return
        }
        input.setSelectionRange(start, end)
        input.focus({ preventScroll: true })
        input.scrollIntoView({ block: 'center', inline: 'nearest' })
      }
      const loadChapter = async () => {
        if (!workId) { onToast('书架里还没有作品。'); return }
        const seq = ++sequence.current
        setLoadingChapter(true)
        setResult(null)
        setBusy(false)
        try {
          const loaded = await remote.chapterText(sessionId, { workId, chapter }).then(unwrap)
          if (sequence.current !== seq) return
          setText((loaded?.text ?? '').replace(/\r\n?/g, '\n'))
          onToast(`已载入《${loaded?.title ?? workId}》第 ${chapter} 章`)
        } catch (error) {
          if (sequence.current === seq) onToast(String(error?.message ?? error))
        } finally {
          if (sequence.current === seq) setLoadingChapter(false)
        }
      }
      const run = async () => {
        if (!text.trim() || loadingChapter || busy) return
        const seq = ++sequence.current
        setBusy(true)
        setShown(8)
        try {
          const next = unwrap(await remote.mirror(sessionId, { text, scene, profileId: snap.profile.id }))
          if (seq === sequence.current) setResult(next)
        } catch (error) {
          if (seq === sequence.current) { setResult(null); onToast(String(error?.message ?? error)) }
        } finally {
          if (seq === sequence.current) setBusy(false)
        }
      }
      const rules = new Map((snap?.profile?.rules ?? []).map((rule) => [rule.id, rule]))
      return h(Sheet, {
        kicker: 'Mirror · 对照镜', title: '对照一段', onClose,
        footer: h('div', { style: { fontSize: 12, color: T.muted, textAlign: 'center' } }, '无总分 · 无百分比 · 无合格线 · 只在对话里改稿'),
      },
        h('div', { style: { fontSize: 12, color: T.muted, fontFamily: T.mono, letterSpacing: '.08em', marginBottom: 4 } }, '场景'),
        h(Scenes, { scene, choose: item => { invalidate(); setScene(item) } }),
        works.length ? h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8 } },
          h('select', {
            value: workId, 'aria-label': '作品', onChange: (event) => { invalidate(); setWorkId(event.target.value); setChapter(1) },
            style: { flex: 1, minWidth: 0, border: `1px solid ${T.line}`, background: T.card, color: T.ink, fontFamily: T.sans, fontSize: 12, padding: '5px 6px', borderRadius: 2 },
          }, works.map((work) => h('option', { key: work.workId, value: work.workId }, `《${work.title}》`))),
          h('input', {
            type: 'number', min: 1, value: chapter, 'aria-label': '章号', onChange: (event) => { invalidate(); setChapter(Math.max(1, Number(event.target.value) || 1)) },
            style: { width: 54, border: `1px solid ${T.line}`, background: T.card, color: T.ink, fontFamily: T.mono, fontSize: 12, padding: '5px 6px', borderRadius: 2 },
          }),
          h(Btn, { ghost: true, onClick: loadChapter, disabled: loadingChapter, style: { padding: '5px 8px', fontSize: 12 } }, loadingChapter ? '载入中…' : '选这一章')) : null,
        h('textarea', {
          ref: editor, value: text, 'aria-label': '待检文本', onChange: (event) => { invalidate(); setText(event.target.value) },
          placeholder: '粘贴一段待检文本……',
          style: {
            width: '100%', minHeight: 90, resize: 'vertical', border: `1px solid ${T.line}`, background: T.card,
            color: T.ink, fontFamily: T.serif, fontSize: 13, lineHeight: 1.8, padding: '8px 9px', borderRadius: 7,
          },
        }),
        h('div', { style: { display: 'flex', gap: 6, marginTop: 8 } },
          h(Btn, { primary: true, onClick: run, disabled: busy || loadingChapter || !text.trim(), style: { flex: 1 } }, busy ? '对照中…' : '开始对照'),
          h(Btn, { ghost: true, onClick: () => { invalidate(); setText('') } }, '清空')),
        result ? h('div', { style: { marginTop: 14 } },
          result.stale ? h('div', { style: { borderLeft: `2px solid ${T.mark}`, background: T.card2, padding: '6px 9px', fontSize: 12, color: T.mark, marginBottom: 8 } }, result.staleReason) : null,
          h(SectionHead, { kicker: 'Result', title: '对照结果', action: `rev ${result.profileRevision}`, onAction: null }),
          h('div', { style: { borderLeft: `2px solid ${T.mark}`, background: T.card2, padding: '6px 9px', fontSize: 12, lineHeight: 1.65, color: T.muted, marginBottom: 2 } },
            h('b', { style: { color: T.mark } }, '没有总分 '), '下面是“和档案的区间相比”，不是好坏。偏离不等于错，可能只是这一章需要另一种写法。'),
          (result.bands ?? []).map((row) => h(MirrorBand, { key: row.metric, row })),
          h(SectionHead, { kicker: 'Findings', title: '命中与偏离', action: `${(result.findings ?? []).length} 处`, onAction: null }),
          (result.findings ?? []).slice(0, shown).map((finding) => {
            const rule = finding.ruleId ? rules.get(finding.ruleId) : null
            return h(Card, { key: finding.id, style: { marginTop: 7, padding: '8px 10px' } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 5 } },
                h(Tag, { tone: rule ? 'mark' : 'muted' }, rule ? '命中' : '未匹配'),
                h('span', { style: { fontSize: 12, color: T.muted } }, DETECTOR_LABEL[finding.detector] ?? finding.detector),
                h('span', { style: { flex: 1 } }),
                finding.span ? h('button', { type: 'button', className: 'voice-link', onClick: () => locate(finding.span),
                  title: '在上方文本框中选中命中位置' }, '定位原文') : null),
              h('div', { style: { fontFamily: T.serif, fontSize: 13, lineHeight: 1.8, color: T.ink, marginTop: 4 } }, `「${finding.quote}」`),
              h('div', { style: { fontSize: 12, color: T.muted, marginTop: 3, lineHeight: 1.6 } }, finding.why),
              h('div', { style: { fontSize: 12, color: rule ? T.accent : T.muted, marginTop: 3 } }, rule ? `对应规则：${rule.title} · 证据 ${rule.evidence ?? 0} 条` : '找不到可追溯的来源：标“未匹配”，不把它算作命中。'))
          }),
          result.findings?.length > shown ? h(Btn, { ghost: true, onClick: () => setShown(shown + 8) }, '查看更多命中') : null,
          !(result.findings ?? []).length ? h('div', { style: { fontSize: 12, color: T.ok, padding: '8px 0' } }, '没有发现可疑句子，仍可以查看上方的节奏区间。') : null,
          h('div', { style: { borderLeft: `2px solid ${T.accent}`, background: T.card2, padding: '6px 9px', fontSize: 12, lineHeight: 1.65, color: T.muted, marginTop: 10 } },
            h('b', { style: { color: T.accent } }, '下一步 '), '可在对话中指定一句请求改写，核对候选后再决定是否采用。')) : null)
    }

    function BriefSheet({ remote, sessionId, profileId, onClose, onToast }) {
      const [scene, setScene] = React.useState('悬疑对峙')
      const [brief, setBrief] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const request = React.useRef(0)
      const [error, setError] = React.useState('')
      const load = async nextScene => {
        const seq = ++request.current
        setBusy(true)
        setBrief(null)
        setError('')
        try {
          const next = unwrap(await remote.brief(sessionId, { scene: nextScene, profileId }))
          if (request.current === seq) setBrief(next)
        } catch (cause) {
          if (request.current === seq) setError(String(cause?.message ?? cause))
        } finally {
          if (request.current === seq) setBusy(false)
        }
      }
      React.useEffect(() => { load(scene); return () => { request.current++ } }, [scene])
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(brief?.markdown ?? '')
          onToast('简报已复制')
        } catch { onToast('复制失败；请手动选中正文复制') }
      }
      return h(Sheet, {
        kicker: 'Brief · 写前简报', title: '文风简报', onClose,
        footer: h('div', { style: { display: 'flex', gap: 6 } },
          h(Btn, { primary: true, onClick: copy, disabled: busy || !brief?.ok || !brief.markdown, style: { flex: 1 } }, '复制简报'),
          h(Btn, { ghost: true, onClick: () => load(scene), disabled: busy }, busy ? '编译中…' : '重新编译')),
      },
        h(Scenes, { scene, choose: item => { if (scene !== item) { request.current++; setBrief(null); setBusy(true); setScene(item) } } }),
        busy ? h('p', { role: 'status' }, '正在编译', scene, '简报…') :
        error ? h('p', { role: 'alert' }, error, '。请重新编译。') :
        brief?.ok ? h('div', null,
          h(Card, { marked: true },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
              h(Mono, null, `BRIEF · ${brief.scene ?? scene}`),
              brief.sources?.provisional ? h(Tag, { tone: 'mark' }, '低置信') : null,
              brief.sources?.status && brief.sources.status !== 'confirmed' ? h(Tag, { tone: 'mark' }, '未确认') : null,
              h('span', { style: { flex: 1 } }),
              h(Mono, null, `${brief.chars ?? 0} / 600 字`)),
            h('pre', { style: { margin: '8px 0 0', whiteSpace: 'pre-wrap', fontFamily: T.serif, fontSize: 14, lineHeight: 1.9, color: T.ink } }, brief.markdown ?? '')),
          (Array.isArray(brief.warnings) ? brief.warnings : []).length
            ? h('div', { style: { borderLeft: `2px solid ${T.mark}`, background: T.card2, padding: '7px 9px', marginTop: 8, fontSize: 12, lineHeight: 1.65, color: T.muted } },
              h('div', { style: { color: T.mark, fontWeight: 600, marginBottom: 3 } }, '这份简报为什么不全'),
              brief.warnings.map((warning, index) => h('div', { key: `${index}-${warning}`, style: { marginTop: index ? 3 : 0 } }, `· ${warning}`)))
            : null,
          h('div', { style: { marginTop: 6, fontSize: 12, color: T.muted } }, `来自 ${brief.rules?.length ?? 0} 条规则 · 锚点 ${brief.anchors ?? 0} · 样段 ${brief.sample ?? 0} 字 · v${brief.sources?.profileVersion ?? '—'}`))
          : h(Empty, { icon: 'spark', title: brief?.message ?? '还没有可编译的简报', lines: ['先建立并确认档案，再回来生成。'] }))
    }

    function ImportSheet({ onClose, onFolder, onFiles, onPath, busy }) {
      const [sourceType, setSourceType] = React.useState('reference')
      const [pathValue, setPathValue] = React.useState('')
      const pathRef = React.useRef(null)
      const fileRef = React.useRef(null)
      const [over, setOver] = React.useState(false)
      const [warning, setWarning] = React.useState('')
      const submit = files => {
        if (busy) return
        if (!files.length || files.some(f => !/\.(txt|md|markdown)$/i.test(f.name))) {
          setWarning('请拖入 TXT 或 Markdown 文件。导入目录请用“选文件夹”。')
          return
        }
        if (files.length > 20) { setWarning('一次最多 20 个文件，请分批导入。'); return }
        setWarning('')
        onFiles(files, sourceType)
      }
      return h(Sheet, {
        kicker: 'Import · 建立书架', title: '导入作品', onClose,
        footer: h('div', { style: { fontSize: 12, color: T.muted, textAlign: 'center' } }, '导入与统计均在本地完成'),
      },
        h('div', { style: { fontSize: 12, color: T.muted, fontFamily: T.mono, letterSpacing: '.08em', marginBottom: 4 } }, '这些文本是什么'),
        h('div', { style: { display: 'flex', border: `1px solid ${T.line}`, borderRadius: 7, overflow: 'hidden', marginBottom: 10 } },
          [['reference', '参考作品'], ['own', '我的旧稿']].map(([value, label]) => h('button', {
            key: value, type: 'button', className: 'dsh-seg', disabled: busy, 'aria-pressed': sourceType === value, onClick: () => setSourceType(value),
            style: { appearance: 'none', borderTop: 'none', borderLeft: 'none', flex: 1, padding: '6px 4px', cursor: 'pointer', fontFamily: T.sans, fontSize: 13, background: sourceType === value ? T.accentSoft : T.card, color: sourceType === value ? T.accent : T.muted, borderRight: `1px solid ${T.line}` },
          }, label))),
        h('div', { style: { fontSize: 12, color: T.muted, lineHeight: 1.6, margin: '-4px 0 9px' } },
          sourceType === 'own'
            ? '旧稿可以提供最多 400 字的示例，帮助写作助手保留你的笔调。'
            : '参考作品用于学习写法，不会把原文当成你的样段。'),
        h('div', {
          className: 'voice-drop', 'data-over': over,
          onDragOver: event => { event.preventDefault(); event.stopPropagation(); if (!busy) setOver(true) },
          onDragLeave: event => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(false) },
          onDrop: event => {
            event.preventDefault()
            event.stopPropagation()
            setOver(false)
            if (Array.from(event.dataTransfer.items ?? []).some(item => item.webkitGetAsEntry?.()?.isDirectory)) {
              setWarning('导入目录请用“选文件夹”。')
              return
            }
            submit(Array.from(event.dataTransfer.files))
          },
        },
          h(Icon, { name: 'folder', size: 24, style: { color: T.accent } }),
          h('div', { style: { fontSize: 15, fontWeight: 600, margin: '6px 0' } }, busy ? '正在导入并统计…' : over ? '松开以导入' : '把 TXT 或 Markdown 文件拖进来'),
          h('div', { className: 'voice-hint' }, '最多 20 个文件，单个 ≤ 6 MB，共 ≤ 20 MB'),
          h('div', { className: 'voice-line', style: { justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' } },
            h(Btn, { primary: true, disabled: busy, onClick: () => fileRef.current?.click() }, '选文件'),
            h(Btn, { disabled: busy, onClick: () => onFolder(sourceType) }, '选文件夹'),
            h('input', { ref: fileRef, type: 'file', accept: '.txt,.md,.markdown', multiple: true, disabled: busy, style: { display: 'none' },
              onChange: event => { const files = [...event.target.files]; event.target.value = ''; if (files.length) submit(files) } }))),
        warning ? h('p', { role: 'alert', style: { color: T.mark } }, warning) : null,
        h('button', { type: 'button', className: 'voice-link', onClick: () => pathRef.current?.focus(), style: { marginTop: 10 } }, '输入路径'),
        h('div', { style: { display: 'flex', gap: 6, marginTop: 10 } },
          h('input', {
            ref: pathRef, 'aria-label': '作品路径', disabled: busy,
            value: pathValue, onChange: (event) => setPathValue(event.target.value), placeholder: '粘贴作品路径',
            style: { flex: 1, border: `1px solid ${T.line}`, background: T.card, color: T.ink, fontFamily: T.mono, fontSize: 12, padding: '6px 8px', borderRadius: 2 },
          }),
          h(Btn, { ghost: true, onClick: () => onPath(pathValue, sourceType), disabled: busy || !pathValue.trim() }, '导入')),
        h('div', { style: { marginTop: 10, borderLeft: `2px solid ${T.mark}`, background: T.card2, padding: '6px 9px', fontSize: 12, lineHeight: 1.65, color: T.muted } },
          h('b', { style: { color: T.mark } }, '第一次导入 '), '建议 2–3 部你认可的作品，再加 3–5 万字自己的旧稿；样本太少时，档案会明确标“低置信”。'))
    }

    const linkBtn = { appearance: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', background: 'transparent', color: T.accent, cursor: 'pointer', fontSize: 12, padding: 0, fontFamily: T.sans, borderBottom: `1px solid ${T.accentSoft}` }

    /* ════════════════════════════════════════════════════════════════════════
     * 4. Panel
     * ════════════════════════════════════════════════════════════════════════ */
    // 侧栏会保持挂载。只在当前页签可见时检查外部命令，不重复加载书架。
    function panelVisible(node) {
      if (!node || !node.getClientRects().length || getComputedStyle(node).visibility !== 'visible') return false
      const rect = node.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0 && rect.right > 1 && rect.bottom > 1
        && rect.left < window.innerWidth - 1 && rect.top < window.innerHeight - 1
    }

    function useSessionMode(remote, sessionId, root, setToast) {
      const [state, setState] = React.useState(null)
      const [saving, setSaving] = React.useState(false)
      const pending = React.useRef(null)
      const sync = React.useCallback(async (next) => {
        const writing = typeof next === 'boolean'
        if (!remote || !sessionId || pending.current?.writing) return
        const request = { writing }
        pending.current = request
        if (writing) setSaving(true)
        try {
          const value = unwrap(await (writing ? remote.setMode(sessionId, next) : remote.status(sessionId)))
          if (pending.current !== request) return
          setState(old => old?.on === value.on && old?.controlled === value.controlled && old?.manualOn === value.manualOn ? old : value)
          if (writing) {
            setToast(value.controlled
              ? `独立偏好已保存为${value.manualOn ? '开' : '关'}，当前由故事总控管理。`
              : `创作风格已${value.on ? '开' : '关'}`)
          }
        } catch (error) {
          if (pending.current !== request) return
          setState(null)
          if (writing) setToast(String(error?.message ?? error))
        } finally {
          if (pending.current === request) {
            pending.current = null
            if (writing) setSaving(false)
          }
        }
      }, [remote, sessionId, setToast])
      React.useEffect(() => {
        const check = () => {
          if (!pending.current && !document.hidden && panelVisible(root.current)) sync()
        }
        const timer = setInterval(check, 2500)
        document.addEventListener('visibilitychange', check)
        return () => {
          pending.current = null
          clearInterval(timer)
          document.removeEventListener('visibilitychange', check)
        }
      }, [sync, root])
      return { state, saving, sync }
    }

    function VoicePanel({ sessionId, remote }) {
      const [phase, setPhase] = React.useState('loading')
      const [error, setError] = React.useState(null)
      const root = React.useRef(null)
      const [snap, setSnap] = React.useState(null)
      const [tab, setTab] = React.useState('shelf')
      const [sheet, setSheet] = React.useState(null)
      const [toast, setToast] = React.useState(null)
      const { state, saving, sync } = useSessionMode(remote, sessionId, root, setToast)
      const mode = state?.on
      const controlled = state?.controlled
      const [busy, setBusy] = React.useState(null)
      const [theme, setTheme] = React.useState(() => {
        try {
          const saved = localStorage.getItem('dsh-voice-theme')
          return THEME_BY_ID.has(saved) ? saved : 'auto'
        } catch {
          return 'auto'
        }
      })
      React.useEffect(() => {
        try { localStorage.setItem('dsh-voice-theme', theme) } catch { /* 隐私模式忽略 */ }
      }, [theme])
      React.useEffect(() => { if (sheet) setToast(null) }, [sheet])
      const themeVars = (THEME_BY_ID.get(theme) ?? THEME_BY_ID.get('auto')).vars

      const loadId = React.useRef(0)
      const running = React.useRef(false)
      const scroll = React.useRef(null)
      const tabId = React.useId()
      React.useLayoutEffect(() => { if (scroll.current) scroll.current.scrollTop = 0 }, [tab])
      const load = React.useCallback(async () => {
        const seq = ++loadId.current
        if (!remote || !sessionId) { setPhase('error'); setError('面板服务还没挂载'); return }
        // DSH restores the sidebar before the session agent on a cold start.
        // Retry this read only. Refresh, session changes and disposal supersede it.
        const delays = [250, 500, 1000, 2000, 3500]
        for (let attempt = 0; seq === loadId.current; attempt++) {
          try {
            sync()
            const panelResult = unwrap(await remote.panel(sessionId, {}))
            if (seq !== loadId.current) return
            setSnap(panelResult)
            setPhase('ready')
            setError(null)
            return
          } catch (cause) {
            if (seq !== loadId.current) return
            const message = String(cause?.message ?? cause)
            if (attempt < delays.length && message.includes('会话尚未加载')) {
              setPhase('loading')
              await new Promise(resolve => setTimeout(resolve, delays[attempt]))
              continue
            }
            setPhase('error')
            setError(message)
            return
          }
        }
      }, [remote, sessionId, sync])

      React.useEffect(() => {
        load()
        // A collapsed DSH pane keeps its full size. It can move outside the
        // viewport or inherit visibility:hidden without a resize event.
        const node = root.current
        let hidden = !panelVisible(node)
        const check = () => {
          const visible = panelVisible(node)
          if (visible && hidden && !running.current && !node.querySelector('[role=dialog]')) load()
          hidden = !visible
        }
        const position = new IntersectionObserver(check, { threshold: [0, 0.01] })
        position.observe(node)
        const visibility = new MutationObserver(check)
        for (let el = node.parentElement; el; el = el.parentElement) {
          visibility.observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] })
        }
        return () => { position.disconnect(); visibility.disconnect(); loadId.current++ }
      }, [load])
      React.useEffect(() => {
        if (!toast) return undefined
        const timer = setTimeout(() => setToast(null), 3600)
        return () => clearTimeout(timer)
      }, [toast])

      const run = async (key, task, success) => {
        if (running.current) return false
        running.current = true
        setBusy(key)
        try {
          await task()
          if (success) setToast(success)
          await load()
          return true
        } catch (cause) {
          setToast(String(cause?.message ?? cause))
          return false
        } finally {
          running.current = false
          setBusy(null)
        }
      }

      const toggleMode = () => sync(!state.manualOn)

      const makeBrief = () => setSheet({ kind: 'brief' })
      const openMirror = () => setSheet({ kind: 'mirror' })
      const openEvidence = (filter) => setSheet({ kind: 'evidence', filter: filter ?? {} })
      const openHistory = () => setSheet({ kind: 'timeline' })
      const openImport = () => setSheet({ kind: 'import' })
      const openRules = () => setSheet({ kind: 'rules' })
      const openPersonas = () => setSheet({ kind: 'personas' })
      const openReader = () => setSheet({ kind: 'reader' })

      const showImported = async (result) => {
        const works = result?.imported ?? []
        const skipped = result?.skipped ?? []
        const failures = skipped.filter(item => item.reason !== 'duplicate')
        const messages = ['导入 ' + works.length + ' 部']
        if (works.length) {
          try {
            const stats = await remote.measureWorks(sessionId, { workIds: works.map(work => work.workId) }).then(unwrap)
            messages.push('已统计 ' + stats.measured.filter(item => item.ok).length + ' 部')
            const failed = stats.measured.find(item => !item.ok)
            if (failed) messages.push('部分统计失败，请重新统计。' + failed.error)
          } catch {
            messages.push('统计中断，可在书架重新统计')
          }
          setSheet(prev => prev?.kind === 'import' ? null : prev)
        }
        if (skipped.length > failures.length) messages.push('重复 ' + (skipped.length - failures.length) + ' 部')
        if (failures.length) messages.push('失败 ' + failures.length + ' 部，' + (failures[0].message || failures[0].reason))
        setToast(messages.join(' · '))
      }

      const importFolder = (sourceType) => run('import-folder', async () => {
        const result = await remote.importFolder(sessionId, { sourceType }).then(unwrap)
        if (result?.cancelled) { setToast('已取消'); return }
        await showImported(result)
      }, null)

      const importFiles = (files, sourceType) => run('import-files', async () => {
        const list = []
        let total = 0
        for (const file of files) {
          if (file.size > 6_000_000) throw new Error(`${file.name} 超过 6 MB；大文件请用「选文件夹」导入。`)
          total += file.size
          if (total > 20_000_000) throw new Error('一次最多约 20 MB；请分批。')
          const buffer = await file.arrayBuffer()
          list.push({ name: file.name, base64: bytesToBase64(new Uint8Array(buffer)) })
        }
        if (!list.length) throw new Error('没有选择文件')
        const result = await remote.importTexts(sessionId, { files: list, sourceType }).then(unwrap)
        await showImported(result)
      }, null)

      const importPath = (value, sourceType) => run('import-path', async () => {
        if (!String(value ?? '').trim()) throw new Error('先填一个路径')
        const result = await remote.importPath(sessionId, { path: value, sourceType }).then(unwrap)
        await showImported(result)
      })

      const measureWorks = (workIds) => run(workIds[0], async () => {
        const result = await remote.measureWorks(sessionId, { workIds }).then(unwrap)
        const failure = result.measured.find(item => !item.ok)
        setToast(failure ? '统计失败，' + failure.error : `统计完成 ${result.measured.length} 部`)
      }, null)

      const removeWork = (workId) => run('remove', async () => {
        const result = await remote.removeWork(sessionId, { workId }).then(unwrap)
        setSheet(prev => prev?.kind === 'remove' ? null : prev)
        setToast(`已移除《${result?.title ?? workId}》`)
      }, null)

      const createProfile = () => run('create', async () => {
        const result = await remote.createProfile(sessionId, {}).then(unwrap)
        setToast(`档案 v${result?.profile?.version ?? '1.1'} 已建立`)
        setTab('style')
      }, null)

      const saveWeights = (blend) => run('weights', async () => {
        await remote.saveWeights(sessionId, { book: snap.book, profileId: snap.profile.id, expectedRevision: snap.profile.revision, blend: { global: blend } }).then(unwrap)
      }, '权重已保存，下一次简报生效')

      const extractTechniques = () => run('extract', async () => {
        const result = await remote.extractTechniques(sessionId, {
          mode: 'quick', book: snap.book, profileId: snap.profile.id, workIds: snap.works.map(w => w.workId),
        }).then(unwrap)
        setSheet(prev => prev?.kind === 'extract' ? null : prev)
        if (result?.added) { setToast(`提取 ${result.added} 张候选技法，去「学习」确认`); setTab('learn') }
        else setToast(result?.accepted === 0 ? '没有提取到可用技法（引文没通过校验）' : '没有新增技法')
      }, null)

      const accept = (candidate) => run('accept', async () => {
        await remote.acceptCandidate(sessionId, { book: snap.book, profileId: snap.profile.id, candidateId: candidate.id }).then(unwrap)
      }, '已写进档案')

      const reject = (candidate) => run('reject', async () => {
        await remote.rejectCandidate(sessionId, { book: snap.book, candidateId: candidate.id }).then(unwrap)
      }, '已忽略')

      const setRule = (rule, status) => run('rule', async () => {
        unwrap(await remote.setRuleStatus(sessionId, { book: snap.book, profileId: snap.profile.id, ruleId: rule.id, status, expectedRevision: snap.profile.revision }))
      }, status === 'confirmed' ? '技法已确认' : '已忽略该技法')

      const ready = phase === 'ready'
      const profile = snap?.profile
      const totalPending = (snap?.pending?.length ?? 0) + (profile?.rules.filter(rule => rule.status === 'candidate').length ?? 0)
      const tabs = [
        ['shelf', '书架', 'book', snap?.works?.length ?? 0],
        ['style', '档案', 'sliders', snap?.profile?.rules?.filter((rule) => rule.status === 'confirmed').length ?? 0],
        ['learn', '学习', 'spark', totalPending],
      ]

      const body = phase === 'loading'
        ? h('p', { role: 'status' }, '正在读取书架…')
        : !ready
          ? h(Empty, { icon: 'alert', title: '面板读取失败', lines: [error], action: '重新尝试', onAction: load })
          : tab === 'shelf'
            ? h(ShelfTab, { snap, onImport: openImport, onRemove: work => setSheet({ kind: 'remove', work }), onMeasure: measureWorks, busy, onEvidence: openEvidence })
            : tab === 'style'
              ? h(ProfileTab, {
                snap, onSaveWeights: saveWeights, saving: !!busy, onImport: openImport,
                onExtract: snap.works.length ? () => setSheet({ kind: 'extract' }) : null, onLearn: () => setTab('learn'),
                onEvidence: openEvidence, onHistory: openHistory, onRules: openRules, onPersonas: openPersonas, onReader: openReader,
              })
              : h(LearnTab, { snap, onAccept: accept, onReject: reject, onSetRule: setRule, onEvidence: openEvidence, onHistory: openHistory, busy })

      const navigate = (event, index) => {
        const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key]
        if (next == null) return
        event.preventDefault()
        setTab(tabs[next][0])
        event.currentTarget.parentNode.children[next].focus()
      }
      const confirmSheet = sheet?.kind === 'remove' || sheet?.kind === 'extract'
      const removing = sheet?.kind === 'remove'
      const close = () => setSheet(null)
      const colors = { ...themeVars, colorScheme: theme === 'auto' ? 'inherit' : theme === 'dark' ? 'dark' : 'light' }
      return h('div', {
        ref: root, className: 'dsh-voice-panel',
        style: { ...colors, position: 'relative', height: '100%', minHeight: 0, background: T.bg, color: T.ink, fontFamily: T.sans, fontSize: 13, overflow: 'hidden' },
      },
        h('style', null, PANEL_CSS),
        h('div', { className: 'voice-base', style: { display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 } },
          h('div', { style: { padding: '14px 14px 0', background: T.card, borderBottom: `1px solid ${T.line}` } },
            h('div', { className: 'voice-line', style: { flexWrap: 'wrap' } },
              h('strong', { style: { flex: 1, fontSize: 17, minWidth: 90 } }, '风格工作室'),
              h('select', {
                value: theme, onChange: e => setTheme(e.target.value), title: '底色', 'aria-label': '底色',
                style: { cursor: 'pointer', background: T.card, border: `1px solid ${T.line}`, color: T.muted, borderRadius: 7, padding: '3px 5px', fontSize: 12 },
              }, THEME_OPTIONS.map(option => h('option', { key: option.id, value: option.id }, option.label))),
              h(IconBtn, { icon: 'refresh', onClick: load, title: '重新读取', size: 16 })),
            h('div', { className: 'voice-line', style: { margin: '10px 0 6px', flexWrap: 'wrap' } },
              h('div', { style: { flex: 1, minWidth: 70, color: T.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }, title: snap?.book },
                snap?.book || '正在读取…'),
              h('button', {
                type: 'button', onClick: toggleMode, disabled: !state || saving || controlled,
                title: controlled ? '由故事总控管理' : '控制本会话的写作工具，不影响本地书架',
                'aria-pressed': mode, 'aria-label': controlled ? '总控下的创作风格' : '创作风格开关',
                className: 'voice-line',
                style: { cursor: controlled || !state || saving ? 'default' : 'pointer', border: 0, borderRadius: 7, padding: '5px 8px',
                  fontSize: 12, fontFamily: T.sans, fontWeight: 600, background: mode ? T.accentSoft : T.card2, color: mode ? T.accent : T.muted },
              }, saving ? '切换中…' : state ? (controlled ? '总控' : '会话工具') + (mode ? '已开' : '已关') : '正在连接',
              h('span', { 'aria-hidden': true, style: { display: 'flex', alignItems: 'center', justifyContent: mode ? 'flex-end' : 'flex-start', width: 28, height: 16, padding: 2, background: mode ? T.accent : T.muted, borderRadius: 10 } },
                h('span', { style: { width: 12, height: 12, background: T.card, borderRadius: 10 } })))),
            h('div', { role: 'tablist', 'aria-label': '创作风格分页', style: { display: 'flex', gap: 6 } },
              tabs.map(([id, label, icon, count], index) => h('button', {
                key: id, id: tabId + id, type: 'button', role: 'tab', 'aria-controls': tabId + 'body',
                'aria-selected': tab === id, tabIndex: tab === id ? 0 : -1, className: 'dsh-tab',
                onClick: () => setTab(id), onKeyDown: event => navigate(event, index),
                style: { flex: 1, cursor: 'pointer', fontFamily: T.sans, fontSize: 13, fontWeight: tab === id ? 600 : 400,
                  color: tab === id ? T.accent : T.muted, background: 'transparent', padding: '10px 0', border: 0,
                  borderBottom: `2px solid ${tab === id ? T.accent : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 },
              }, h(Icon, { name: icon, size: 16 }), label, count ? h('span', { style: { fontSize: 12, fontVariantNumeric: 'tabular-nums', color: id === 'learn' ? T.mark : 'inherit' } }, count) : null)))),
          h('div', { ref: scroll, className: 'voice-main', role: 'tabpanel', tabIndex: 0, id: tabId + 'body', 'aria-labelledby': tabId + tab },
            controlled ? h('div', { className: 'voice-hint', style: { marginTop: 10 } },
              '本会话由故事总控管理，输入 ', mode ? '/cue off 关闭。' : '/cue on 开启。',
              h('button', { type: 'button', onClick: toggleMode, disabled: saving, 'aria-pressed': state.manualOn, className: 'voice-link',
                title: '只在未加载故事总控时生效' }, '独立偏好 · ', state.manualOn ? '开' : '关'))
              : !mode ? h('div', { className: 'voice-hint', style: { marginTop: 10 } }, state ? '书架和本地对照仍可用。开启会话工具后，AI 才能在对话中调用它们。' : '正在连接会话工具，可点右上角刷新。') : null,
            busy === 'extract' || busy?.startsWith('import-') ? h('div', { role: 'status', className: 'voice-hint' },
              busy === 'extract' ? '正在提取技法，关闭面板不会取消模型调用。' : '正在导入并统计作品…') : null,
            body),
          ready && (profile || snap.works.length) ? h('div', { style: { borderTop: `1px solid ${T.line}`, padding: '12px 14px', background: T.card } },
            profile ? h('div', { className: 'voice-line voice-actions' },
              h(Btn, { primary: true, onClick: makeBrief, style: { flex: 1.25 } }, h(Icon, { name: 'spark', size: 16 }), '生成文风简报'),
              h(Btn, { onClick: openMirror, style: { flex: 1 } }, h(Icon, { name: 'search', size: 16 }), '对照一段'))
              : h(Btn, { primary: true, onClick: tab === 'style' ? createProfile : () => setTab('style'), disabled: !!busy, style: { width: '100%' } },
                busy === 'create' ? '建档中…' : tab === 'style' ? '建立并确认档案' : '下一步，建立文风档案', h(Icon, { name: 'arrow' }))) : null),
        confirmSheet ? h(Sheet, {
          kicker: removing ? '书架管理' : '模型调用', title: removing ? '从书架移除？' : '从作品提取技法？', onClose: close,
          footer: h('div', { className: 'voice-line' },
            h(Btn, { onClick: close, disabled: !!busy }, '取消'),
            h(Btn, { primary: true, disabled: !!busy, onClick: removing ? () => removeWork(sheet.work.workId) : extractTechniques,
              style: { flex: 1, ...(removing ? { background: T.block, color: '#fff', borderColor: T.block } : {}) } },
              busy ? '处理中…' : removing ? '确认移除' : '确认调用模型')),
        }, busy ? h('p', { role: 'status' }, '正在处理，关闭此页不会取消请求。') : removing
          ? h('p', null, '将删除《', sheet.work.title, '》在书架中的副本、分章与统计。原文件保留，已有档案中的引文可能无法回查。')
          : h('div', null,
            h('p', null, '将从下列 ', snap.works.length, ' 部作品取样，发送给宿主配置的模型，可能产生费用。提取结果需要你逐条确认。'),
            snap.works.map(w => h('div', { key: w.workId, className: 'voice-hint' }, roleName(w.sourceType), ' · 《', w.title, '》')))) :
        sheet ? (sheet.kind === 'brief' ? h(BriefSheet, { remote, sessionId, profileId: profile.id, onClose: close, onToast: setToast })
          : sheet.kind === 'mirror' ? h(MirrorSheet, { remote, sessionId, snap, onClose: close, onToast: setToast })
            : sheet.kind === 'evidence' ? h(EvidenceSheet, { snap, filter: sheet.filter, onClose: close, remote, sessionId, onToast: setToast })
              : sheet.kind === 'timeline' ? h(TimelineSheet, { snap, onClose: close })
                : sheet.kind === 'rules' ? h(RulesSheet, { snap, onClose: close, remote, sessionId, onChanged: load, onToast: setToast })
                  : sheet.kind === 'personas' ? h(PersonaSheet, { snap, onClose: close, remote, sessionId, onChanged: load, onToast: setToast })
                    : sheet.kind === 'reader' ? h(ReaderSheet, { snap, onClose: close, remote, sessionId, onChanged: load, onToast: setToast })
                      : h(ImportSheet, { onClose: close, onFolder: importFolder, onFiles: importFiles, onPath: importPath, busy: Boolean(busy) })) : null,
        h(Toast, { text: toast }))
    }

    function VoiceOpenButton({ open }) {
      const [failed, setFailed] = React.useState(false)
      const launch = async () => {
        try { await open(); setFailed(false) }
        catch { setFailed(true) }
      }
      return h('button', {
        type: 'button', onClick: launch, title: failed ? '打开失败，请从右侧栏的开始页进入创作风格' : '打开创作风格侧栏',
        style: { appearance: 'none', border: `1px solid ${T.line}`, background: T.accentSoft, color: T.accent,
          borderRadius: 8, padding: '5px 10px', minHeight: 32, fontSize: 13, fontWeight: 500, lineHeight: '20px', cursor: 'pointer',
          WebkitAppRegion: 'no-drag', whiteSpace: 'nowrap', fontFamily: T.sans, marginRight: 6, display: 'inline-flex', alignItems: 'center', gap: 6 },
      }, h(Icon, { name: 'pen', size: 17 }), failed ? '打开失败，重试' : '创作风格')
    }

    /* ════════════════════════════════════════════════════════════════════════
     * 4. Plugin
     * ════════════════════════════════════════════════════════════════════════ */
    const TAB_ID = 'dsh-novel-voice'
    const TAB_KIND = 'novel-voice'
    const TAB_TITLE = '创作风格'

    return {
      inject: ['slots', 'remote'],
      async apply(ctx) {
        // A failed initial mount must be recoverable from the sidebar. Share
        // one in-flight connection, but never replay a failed write.
        let connecting = null
        let mounted = false
        let disposed = false
        let release
        ctx.effect(() => () => {
          disposed = true
          release?.()
        })
        const connect = async () => {
          if (disposed) throw new Error('创作风格已卸载。')
          if (mounted) {
            const service = ctx.get('remote.voiceStudio')
            if (service) return { service }
            release?.()
            mounted = false
            release = null
          }
          const cleanup = await ctx.remote.$mount(TYPERT_REMOTE)
          const service = !disposed && ctx.get('remote.voiceStudio')
          if (!service) {
            if (typeof cleanup === 'function') cleanup()
            throw new Error('创作风格服务尚未就绪，请重试。')
          }
          mounted = true
          release = typeof cleanup === 'function' ? cleanup : null
          return { service }
        }
        const getService = () => connecting ??= connect().finally(() => { connecting = null })
        const remote = Object.fromEntries(TYPERT_REMOTE.descriptors.map(({ method }) => [
          method, async (...args) => (await getService()).service[method](...args),
        ]))

        const seat = ctx.inject(['sidebarRightTabs', 'sidebarRight'], (scoped) => {
          const tabs = scoped.get('sidebarRightTabs')
          const right = scoped.get('sidebarRight')
          if (!tabs || !right) {
            console.warn('[novel-voice] 宿主右栏服务缺失，不注册页签。')
            return
          }

          scoped.effect(() => tabs.register({
            id: TAB_ID,
            kind: TAB_KIND,
            priority: 'extension',
            keepMounted: true,
            title: () => TAB_TITLE,
            guide: [{
              id: TAB_ID,
              order: 12,
              title: () => TAB_TITLE,
              description: () => '导入旧稿，写前生成简报，写后对照段落',
            }],
          }), 'novel-voice: tab type')

          scoped.effect(() => scoped.slots.inject('sidebar.right.pane.tab', () => scoped.slots.register(
            { name: 'sidebar.right.pane.tab', key: TAB_ID, inject: (sessionId) => ({ sessionId, remote }) },
            props => h(VoicePanel, { ...props, key: props.sessionId }),
          )), 'novel-voice: tab body')

          scoped.effect(() => scoped.slots.inject('conversation.session.header.utilities', () => scoped.slots.register(
            {
              name: 'conversation.session.header.utilities',
              id: 'dsh-novel-voice-open',
              order: 36,
              inject: () => ({
                open: () => right.openTab(TAB_KIND),
              }),
            },
            VoiceOpenButton,
          )), 'novel-voice: header button')
        })

        ctx.effect(() => () => {
          try { seat?.() } catch { /* scope already gone */ }
        })
      },
    }
  },
})


