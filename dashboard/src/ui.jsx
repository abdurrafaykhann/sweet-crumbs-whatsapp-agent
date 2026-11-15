import { useEffect, useState } from 'react'
import { Icon } from './icons.jsx'

export const rs = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK')}`

export const when = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d)) return iso
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
export const clock = (iso) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '')

// Soft tinted pills with a status dot.
const TONES = {
  gray: ['bg-stone-100 text-stone-600 ring-stone-200', 'bg-stone-400'],
  amber: ['bg-amber-50 text-amber-800 ring-amber-200/80', 'bg-amber-500'],
  green: ['bg-emerald-50 text-emerald-800 ring-emerald-200/80', 'bg-emerald-500'],
  red: ['bg-rose-50 text-rose-800 ring-rose-200/80', 'bg-rose-500'],
  blue: ['bg-sky-50 text-sky-800 ring-sky-200/80', 'bg-sky-500'],
  purple: ['bg-violet-50 text-violet-800 ring-violet-200/80', 'bg-violet-500'],
}
export const STATUS_TONE = {
  draft: 'gray', awaiting_advance: 'amber', confirmed: 'blue', scheduled: 'purple', preparing: 'amber',
  ready_for_pickup: 'green', out_for_delivery: 'blue', delivered: 'green', cancelled: 'red', refund_processing: 'red',
}

export function Badge({ tone = 'gray', dot = false, children, className = '' }) {
  const [cls, dotCls] = TONES[tone]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${cls} ${className}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />}
      {children}
    </span>
  )
}

export const StatusBadge = ({ status, label }) => <Badge tone={STATUS_TONE[status] || 'gray'} dot>{label || status}</Badge>

export function Button({ children, variant = 'primary', className = '', ...rest }) {
  const styles = {
    primary: 'text-white shadow-[0_8px_20px_-8px_rgba(174,63,20,.75),inset_0_1px_0_rgba(255,255,255,.28)] hover:brightness-110 active:translate-y-px disabled:opacity-50 disabled:shadow-none [background:linear-gradient(180deg,#d65f27,#ae3f14)]',
    soft: 'bg-crumb-100/80 text-crumb-700 hover:bg-crumb-100 disabled:opacity-50',
    ghost: 'bg-white/70 text-stone-700 ring-1 ring-stone-300/70 hover:bg-white disabled:opacity-50',
    danger: 'bg-white/70 text-rose-700 ring-1 ring-rose-300/80 hover:bg-rose-50 disabled:opacity-50',
  }
  return (
    <button className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${styles[variant]} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export const Card = ({ children, className = '' }) => <div className={`glass rounded-2xl p-4 ${className}`}>{children}</div>

export const Field = ({ label, children }) => (
  <label className="block text-sm">
    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</span>
    {children}
  </label>
)
export const inputCls = 'w-full rounded-xl border border-stone-300/70 bg-white/80 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-crumb-500 focus:bg-white focus:ring-4 focus:ring-crumb-500/15'

export const Empty = ({ children, icon = 'spark' }) => (
  <div className="rise flex flex-col items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white/40 p-10 text-center text-sm text-stone-500">
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-crumb-100/70 text-crumb-600"><Icon name={icon} /></span>
    {children}
  </div>
)

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[1.7rem] font-semibold leading-tight text-stone-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-stone-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function Skeleton({ rows = 4, className = 'h-20' }) {
  return <div className="space-y-3">{Array.from({ length: rows }).map((_, i) => <div key={i} className={`skeleton ${className}`} />)}</div>
}

export function Drawer({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-stone-900/35 backdrop-blur-[3px]" onClick={onClose}>
      <div className="pop glass-strong flex h-full w-full max-w-xl flex-col !rounded-none sm:!rounded-l-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200/70 px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-stone-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 transition hover:bg-stone-900/5"><Icon name="close" className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  )
}

// Small hook: load data now, again when `deps` change, and again whenever the app-wide live tick moves.
export function useLoad(fn, deps, tick = 0) {
  const [state, set] = useState({ data: null, error: null, loading: true })
  useEffect(() => {
    let live = true
    fn().then((data) => live && set({ data, error: null, loading: false }))
      .catch((error) => live && set((s) => ({ data: s.data, error, loading: false })))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return state
}

export function Toasts({ items, dismiss }) {
  return (
    <div className="pointer-events-none fixed bottom-20 right-3 z-50 flex w-[min(92vw,22rem)] flex-col gap-2 md:bottom-5 md:right-5">
      {items.map((t) => (
        <button key={t.id} onClick={() => dismiss(t)} className="pop pointer-events-auto flex items-start gap-3 rounded-2xl bg-stone-900/92 px-4 py-3 text-left text-sm text-white shadow-[0_20px_40px_-12px_rgba(0,0,0,.5)] backdrop-blur-xl">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-crumb-500/90"><Icon name="bag" className="h-4 w-4" /></span>
          <span>
            <span className="block font-semibold">{t.title}</span>
            <span className="block text-stone-300">{t.body}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

export function ErrorNote({ error }) {
  if (!error) return null
  return <div className="rounded-xl bg-rose-50/90 p-3 text-sm text-rose-800 ring-1 ring-rose-200">{error.message}</div>
}

// hash routes: #/orders, #/orders/SC-10432, #/inbox/923001234567
export const go = (page, arg = '') => { window.location.hash = `#/${page}${arg ? '/' + encodeURIComponent(arg) : ''}` }
