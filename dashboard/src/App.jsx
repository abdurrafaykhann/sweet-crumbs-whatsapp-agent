import { useCallback, useEffect, useRef, useState } from 'react'
import { api, setToken, setUnauthorizedHandler, token } from './api.js'
import { Toasts, go } from './ui.jsx'
import { Icon, Logo } from './icons.jsx'
import Login from './pages/Login.jsx'
import Orders from './pages/Orders.jsx'
import Inbox from './pages/Inbox.jsx'
import Escalations from './pages/Escalations.jsx'
import Menu from './pages/Menu.jsx'
import Customers from './pages/Customers.jsx'
import Analytics from './pages/Analytics.jsx'

const TABS = [
  { id: 'orders', label: 'Orders', short: 'Orders', icon: 'orders' },
  { id: 'inbox', label: 'Inbox', short: 'Inbox', icon: 'inbox' },
  { id: 'escalations', label: 'Needs you', short: 'Needs', icon: 'alert' },
  { id: 'menu', label: 'Menu & stock', short: 'Menu', icon: 'menu' },
  { id: 'customers', label: 'Customers', short: 'People', icon: 'users' },
  { id: 'analytics', label: 'Analytics', short: 'Stats', icon: 'chart' },
]

const parseHash = () => {
  const [, page = 'orders', arg = ''] = window.location.hash.split('/')
  return { page: TABS.some((t) => t.id === page) ? page : 'orders', arg: decodeURIComponent(arg) }
}

let audio
function beep(kind) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)()
    const notes = kind === 'escalation' ? [880, 660, 880] : [660, 880]
    notes.forEach((f, i) => {
      const o = audio.createOscillator(); const g = audio.createGain()
      o.frequency.value = f; o.type = 'sine'; o.connect(g); g.connect(audio.destination)
      const t = audio.currentTime + i * 0.16
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
      o.start(t); o.stop(t + 0.15)
    })
  } catch { /* audio not available */ }
}

const role = () => { try { return localStorage.getItem('sc_role') === 'demo' ? 'demo' : 'owner' } catch { return 'owner' } }

export default function App() {
  const [authed, setAuthed] = useState(!!token())
  const [route, setRoute] = useState(parseHash())
  const [tick, setTick] = useState(0)
  const [toasts, setToasts] = useState([])
  const [counts, setCounts] = useState({ escalations: 0, orders: 0 })
  const [sound, setSound] = useState(() => { try { return localStorage.getItem('sc_sound') !== 'off' } catch { return true } })
  const soundRef = useRef(sound)
  soundRef.current = sound

  const logout = useCallback(() => { setToken(null); setAuthed(false) }, [])
  useEffect(() => { setUnauthorizedHandler(logout) }, [logout])
  useEffect(() => {
    const on = () => setRoute(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const toast = useCallback((title, body, ttl = 7000) => {
    const id = Math.random()
    setToasts((t) => [...t.slice(-3), { id, title, body }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ttl)
  }, [])

  const toggleSound = () => {
    const v = !sound
    setSound(v)
    try { localStorage.setItem('sc_sound', v ? 'on' : 'off') } catch { /* ignore */ }
    if (v) beep('order')
  }

  // Live updates: poll /updates every 4 seconds, starting from "now" so a refresh never replays old orders.
  useEffect(() => {
    if (!authed) return undefined
    let stop = false
    let marks = null
    const refreshCounts = () => Promise.all([api.escalations('open'), api.orders({ status: 'awaiting_advance', limit: 1 })])
      .then(([e, o]) => !stop && setCounts({ escalations: e.length, orders: o.total })).catch(() => {})
    refreshCounts()
    const step = async () => {
      try {
        const u = await api.updates(marks || {})
        if (stop) return
        if (marks) {
          let changed = false
          u.orders.forEach((o) => { changed = true; toast(`New order ${o.code}`, `${o.customer} · Rs ${o.total.toLocaleString('en-PK')} · ${o.fulfilment}`); if (soundRef.current) beep('order') })
          u.escalations.forEach((e) => { changed = true; toast('Customer needs a person', `${e.phone} · ${e.reason}`); if (soundRef.current) beep('escalation') })
          if (u.messages.length) changed = true
          if (changed) { setTick((n) => n + 1); refreshCounts() }
        }
        marks = u.watermarks
      } catch { /* offline: try again next time */ }
    }
    step()
    const id = setInterval(step, 4000)
    return () => { stop = true; clearInterval(id) }
  }, [authed, toast])

  if (!authed) return <Login onDone={() => setAuthed(true)} />

  const page = route.page
  const props = { tick, arg: route.arg, toast }
  const isDemo = role() === 'demo'
  const badgeFor = (id) => (id === 'escalations' ? counts.escalations : id === 'orders' ? counts.orders : 0)

  return (
    <div className="flex h-full flex-col md:flex-row">
      {/* Sidebar (desktop) */}
      <aside className="glass-strong m-3 mr-0 hidden w-64 shrink-0 flex-col rounded-3xl md:flex">
        <div className="flex items-center gap-3 px-5 pb-4 pt-6">
          <Logo />
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold text-stone-900">Sweet Crumbs</div>
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">Owner console</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-2">
          {TABS.map((t) => {
            const active = page === t.id
            const n = badgeFor(t.id)
            return (
              <button key={t.id} onClick={() => go(t.id)} className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${active ? 'bg-white text-crumb-700 shadow-[0_6px_16px_-8px_rgba(61,36,20,.35)]' : 'text-stone-600 hover:bg-white/60 hover:text-stone-900'}`}>
                {active && <span className="absolute -left-3 top-2.5 h-5 w-1 rounded-r-full bg-crumb-500" />}
                <Icon name={t.icon} className={`h-[18px] w-[18px] ${active ? 'text-crumb-500' : 'text-stone-400 group-hover:text-stone-600'}`} />
                <span className="flex-1">{t.label}</span>
                {n > 0 && <span title={t.id === 'orders' ? 'Waiting for an advance check' : 'Open escalations'} className={`tnum rounded-full px-2 py-0.5 text-[11px] font-semibold text-white ${t.id === 'escalations' ? 'bg-rose-500' : 'bg-amber-500'}`}>{n}</span>}
              </button>
            )
          })}
        </nav>
        <div className="m-3 space-y-1 rounded-2xl bg-white/55 p-2">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: 'linear-gradient(145deg,#e0773a,#8b3110)' }}>{isDemo ? 'D' : 'O'}</span>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-stone-800">{isDemo ? 'Demo visitor' : 'Owner'}</div>
              <div className="text-[11px] text-stone-500">{isDemo ? 'Read-only access' : 'Full access'}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button onClick={toggleSound} className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-medium text-stone-600 transition hover:bg-white"><Icon name={sound ? 'sound' : 'mute'} className="h-4 w-4" />{sound ? 'Sound on' : 'Muted'}</button>
            <button onClick={logout} className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-medium text-stone-600 transition hover:bg-white"><Icon name="logout" className="h-4 w-4" />Log out</button>
          </div>
        </div>
      </aside>

      {/* Top bar (mobile) */}
      <header className="glass-strong m-2 mb-0 flex items-center justify-between rounded-2xl px-3 py-2 md:hidden">
        <div className="flex items-center gap-2.5"><Logo size={30} /><span className="font-display text-base font-semibold text-stone-900">Sweet Crumbs</span></div>
        <div className="flex items-center gap-1 text-stone-600">
          <button onClick={toggleSound} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/70" aria-label="Toggle sound"><Icon name={sound ? 'sound' : 'mute'} className="h-[18px] w-[18px]" /></button>
          <button onClick={logout} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/70" aria-label="Log out"><Icon name="logout" className="h-[18px] w-[18px]" /></button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        {isDemo && (
          <div className="mx-3 mt-3 flex items-center justify-center gap-2 rounded-xl bg-amber-100/80 px-4 py-1.5 text-center text-xs font-medium text-amber-900 ring-1 ring-amber-200 md:mx-6 md:mt-4">
            <Icon name="shield" className="h-4 w-4" /> Demo login: read-only. You can look around, but changes are switched off.
          </div>
        )}
        <div key={page} className="rise mx-auto max-w-6xl p-3 md:p-7">
          {page === 'orders' && <Orders {...props} />}
          {page === 'inbox' && <Inbox {...props} />}
          {page === 'escalations' && <Escalations {...props} />}
          {page === 'menu' && <Menu {...props} />}
          {page === 'customers' && <Customers {...props} />}
          {page === 'analytics' && <Analytics {...props} />}
        </div>
      </main>

      {/* Bottom tab bar (mobile) */}
      <nav className="glass-strong m-2 mt-0 grid grid-cols-6 rounded-2xl p-1 md:hidden">
        {TABS.map((t) => {
          const active = page === t.id
          const n = badgeFor(t.id)
          return (
            <button key={t.id} onClick={() => go(t.id)} className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition ${active ? 'bg-white text-crumb-700 shadow-sm' : 'text-stone-500'}`}>
              <Icon name={t.icon} className="h-[19px] w-[19px]" />
              <span>{t.short}</span>
              {n > 0 && t.id === 'escalations' && <span className="tnum absolute right-2 top-0.5 rounded-full bg-rose-500 px-1.5 text-[9px] font-bold text-white">{n}</span>}
            </button>
          )
        })}
      </nav>
      <Toasts items={toasts} dismiss={(t) => setToasts((x) => x.filter((y) => y.id !== t.id))} />
    </div>
  )
}
