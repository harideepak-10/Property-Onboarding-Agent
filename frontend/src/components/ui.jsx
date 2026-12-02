import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const PATHS = {
  grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  home: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/>',
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.6l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".8"/><circle cx="4.5" cy="12" r=".8"/><circle cx="4.5" cy="18" r=".8"/>',
  alert: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  checkc: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  bed: '<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="11" r="1.6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 14h.01M15 14h.01"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
  dollar: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  scale: '<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 21h8"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
}

export function Icon({ name, small }) {
  return <svg className={small ? 'i s' : 'i'} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: PATHS[name] || '' }} />
}

export function Ring({ pct, size = 84, stroke = 8 }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={pct === 100 ? 'var(--ok)' : 'var(--accent)'} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <b className="num">{pct}%</b>
    </div>
  )
}

export const STATE = {
  live: ['p-ok', 'Live'], blocked: ['p-bad', 'Blocked'], waiting: ['p-warn', 'Waiting'], on_track: ['p-acc', 'On track'],
}
export const STEP_STATUS = {
  done: ['p-ok', 'Done'], in_progress: ['p-acc', 'In progress'], waiting: ['p-warn', 'Waiting'],
  blocked: ['p-bad', 'Blocked'], ready: ['p-info', 'Ready to start'], locked: ['p-info', 'Not started'],
}
export function Pill({ map, value, nodot }) {
  const [cls, label] = map[value] || ['p-info', value]
  return <span className={`pill ${cls}${nodot ? ' nodot' : ''}`}>{label}</span>
}

export const UserCtx = createContext(null)
/** Mirrors the server's role rules so buttons can explain why they're disabled. The server still enforces them. */
export function useCan(perm) {
  const u = useContext(UserCtx)
  return !u?.permissions || u.permissions.includes(perm)
}
export const ROLE_LABEL = { admin: 'Admin', manager: 'Manager', coordinator: 'Coordinator', viewer: 'Viewer' }

const ToastCtx = createContext(() => {})
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null)
  const timer = useRef()
  const show = useCallback((m) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(null), 3200) }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="toast" role="status" style={{ display: msg ? 'block' : 'none' }}>{msg}</div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

export function Loading() {
  return <div className="skel" aria-busy="true" aria-label="Loading">
    <i style={{ height: 44, width: '38%' }} />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>{[0, 1, 2, 3].map(k => <i key={k} style={{ height: 104 }} />)}</div>
    <i style={{ height: 320 }} />
  </div>
}

/** Counts up to a number once it appears. Non-numbers are shown as-is. */
export function CountUp({ value, duration = 900, format }) {
  const n = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9.-]/g, ''))
  const numeric = value !== '' && value !== null && !Number.isNaN(n) && /^[\d.,$-]+%?$/.test(String(value).trim())
  const [shown, setShown] = useState(numeric ? 0 : value)
  useEffect(() => {
    if (!numeric) { setShown(value); return }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setShown(n); return }
    let raf, start
    const tick = (t) => {
      start ??= t
      const p = Math.min(1, (t - start) / duration)
      setShown(n * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  if (!numeric) return <>{value}</>
  if (format) return <>{format(shown)}</>
  const decimals = (String(value).match(/\.(\d+)/)?.[1] || '').length
  return <>{String(value).trim().startsWith('$') ? '$' : ''}{shown.toLocaleString('en-CA', { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}{String(value).trim().endsWith('%') ? '%' : ''}</>
}

/** Tiny decorative area chart for KPI cards. */
export function Spark({ points, color = 'var(--accent)' }) {
  if (!points?.length) return null
  const max = Math.max(1, ...points), w = 100, h = 40
  const xy = points.map((v, i) => [i / Math.max(1, points.length - 1) * w, h - (v / max) * (h - 6) - 3])
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const id = 'g' + Math.round(Math.random() * 1e6)
  return <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".18" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
    <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} /><path d={line} fill="none" stroke={color} strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
  </svg>
}
export const openNewProperty = () => window.dispatchEvent(new Event('open-new-property'))

export function EmptyStart({ title, text }) {
  return (
    <div className="card empty-start">
      <div className="es-icon"><Icon name="home" /></div>
      <h3>{title}</h3>
      <p className="muted">{text}</p>
      <button className="btn primary" type="button" onClick={openNewProperty}><Icon name="plus" small />New property</button>
    </div>
  )
}

export function ErrorBox({ error }) { return error ? <div className="error">{String(error.message || error)}</div> : null }

export function Kpi({ tone, icon, label, value, detail, spark }) {
  return (
    <div className="card kpi">
      {spark && <Spark points={spark} />}
      <div className="kpi-top">{label}<div className={`kpi-ic ${tone}`}><Icon name={icon} small /></div></div>
      <div className="v"><CountUp value={value} /></div>
      <div className="d">{detail}</div>
    </div>
  )
}

const PH = ['linear-gradient(135deg,#1f5c52,#7fb5a6)', 'linear-gradient(135deg,#6b5a49,#c9b49c)', 'linear-gradient(135deg,#3d4f6b,#9fb1cc)', 'linear-gradient(135deg,#7a4b3a,#d19a7f)', 'linear-gradient(135deg,#4d5a3b,#a9b98a)']
/** Shown until a property has photos: a calm colour field with the street initial. */
export function PhotoPlaceholder({ p }) {
  const street = p.street_name || ''
  return <div className="ph-empty" style={{ '--ph-bg': PH[(p.id || 0) % PH.length] }}>
    <div>{street.replace(/^(the|st\.?)\s+/i, '').slice(0, 1)}<small>{street}{p.unit ? ` · ${p.unit}` : ''}</small></div></div>
}
