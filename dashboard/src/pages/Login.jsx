import { useState } from 'react'
import { api, setToken } from '../api.js'
import { Button, ErrorNote, inputCls } from '../ui.jsx'
import { Icon, Logo } from '../icons.jsx'

const POINTS = [
  ['bot', 'Answers in English, Roman Urdu and Urdu', 'A warm shop-manager tone, with prices read from the real menu.'],
  ['shield', 'Rules enforced in code', 'No order without an explicit yes, and a person verifies every payment.'],
  ['chart', 'Live orders, one tap to update', 'Customers are told in their own language when their order moves.'],
]

export default function Login({ onDone }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      const { token, role } = await api.login(password)
      setToken(token)
      try { localStorage.setItem('sc_role', role) } catch { /* private mode */ }
      onDone()
    } catch (err) {
      setError(err.status === 503 ? new Error('Login is switched off: set ADMIN_PASSWORD and JWT_SECRET (16+ characters) in .env.') :
        err.status === 429 ? new Error('Too many attempts. Wait a minute.') : new Error('That password is not right.'))
    } finally { setBusy(false) }
  }

  return (
    <div className="flex min-h-full items-stretch p-3 md:p-5">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-30px_rgba(61,36,20,.45)] md:grid-cols-[1.05fr_1fr]">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden p-10 text-white md:flex" style={{ background: 'linear-gradient(155deg,#3d1b0d 0%,#7a2e0f 45%,#c9501f 120%)' }}>
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-rose-400/25 blur-3xl" />
          <div className="relative flex items-center gap-3"><Logo size={40} /><span className="font-display text-xl font-semibold">Sweet Crumbs</span></div>
          <div className="relative">
            <p className="font-display text-[2.4rem] font-semibold leading-[1.1]">Your bakery's WhatsApp, run by an assistant that never sleeps.</p>
            <ul className="mt-8 space-y-5">
              {POINTS.map(([icon, title, text]) => (
                <li key={title} className="flex gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20 backdrop-blur"><Icon name={icon} className="h-[18px] w-[18px]" /></span>
                  <span><span className="block text-sm font-semibold">{title}</span><span className="block text-sm text-white/70">{text}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-white/55">Demo project · fictional bakery · data is sample data</p>
        </div>

        {/* Form */}
        <div className="flex items-center justify-center bg-white/75 p-6 backdrop-blur-xl sm:p-12">
          <form onSubmit={submit} className="rise w-full max-w-sm space-y-5">
            <div className="md:hidden"><Logo size={44} /></div>
            <div>
              <h1 className="font-display text-3xl font-semibold text-stone-900">Welcome back</h1>
              <p className="mt-1 text-sm text-stone-500">Sign in to the owner console.</p>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-500">Password</span>
              <input autoFocus type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} autoComplete="current-password" placeholder="••••••••" />
            </label>
            <ErrorNote error={error} />
            <Button type="submit" disabled={busy || !password} className="w-full !py-3">{busy ? 'Checking…' : 'Sign in'}<Icon name="arrow" className="h-4 w-4" /></Button>
            <p className="text-center text-xs text-stone-500">Visiting? Use the read-only demo password from the project README.</p>
          </form>
        </div>
      </div>
    </div>
  )
}
