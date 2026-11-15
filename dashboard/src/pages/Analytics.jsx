import { useState } from 'react'
import { api } from '../api.js'
import { Icon } from '../icons.jsx'
import { Card, ErrorNote, PageHeader, Skeleton, inputCls, rs, useLoad } from '../ui.jsx'

const TONE = {
  caramel: 'from-[#ffe9d9] to-[#f6c8a4] text-crumb-700',
  green: 'from-emerald-50 to-emerald-200/80 text-emerald-800',
  rose: 'from-rose-50 to-rose-200/80 text-rose-800',
  sky: 'from-sky-50 to-sky-200/80 text-sky-800',
  amber: 'from-amber-50 to-amber-200/80 text-amber-800',
}

function Stat({ label, value, hint, icon, tone = 'caramel' }) {
  return (
    <Card className="rise flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-500">{label}</div>
        <div className="tnum mt-1.5 font-display text-[1.9rem] font-semibold leading-none text-stone-900">{value}</div>
        {hint && <div className="mt-1.5 truncate text-xs text-stone-500">{hint}</div>}
      </div>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${TONE[tone]}`}><Icon name={icon} className="h-5 w-5" /></span>
    </Card>
  )
}

function Bars({ rows, labelKey, valueKey, format = (v) => v }) {
  const max = Math.max(1, ...rows.map((r) => r[valueKey]))
  if (!rows.length) return <div className="py-6 text-center text-sm text-stone-500">Nothing yet.</div>
  return (
    <div className="space-y-3.5">
      {rows.map((r, i) => (
        <div key={r[labelKey]} className="text-sm">
          <div className="mb-1 flex justify-between gap-3"><span className="truncate text-stone-700">{r[labelKey]}</span><span className="tnum font-semibold text-stone-900">{format(r[valueKey])}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-stone-900/[.06]">
            <div className="h-2 rounded-full" style={{ width: `${(100 * r[valueKey]) / max}%`, background: 'linear-gradient(90deg,#e8853f,#c9501f)', opacity: 1 - i * 0.045 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function Meter({ label, used, limit, pct }) {
  const color = pct >= 90 ? '#e11d48' : pct >= 60 ? '#f59e0b' : '#10b981'
  return (
    <div className="text-xs">
      <div className="flex justify-between text-stone-600"><span>{label}</span><span className="tnum">{used.toLocaleString()} / {limit.toLocaleString()} <b className="text-stone-800">({pct}%)</b></span></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-900/[.07]"><div className="h-1.5 rounded-full transition-[width] duration-700" style={{ width: `${Math.min(100, pct)}%`, background: color }} /></div>
    </div>
  )
}

export default function Analytics({ tick }) {
  const [days, setDays] = useState(7)
  const a = useLoad(() => api.analytics(days), [days], tick)
  const d = a.data
  const seconds = (ms) => (ms ? `${(ms / 1000).toFixed(1)} s` : '–')

  return (
    <div className="space-y-5">
      <PageHeader title="Analytics" subtitle="How the shop and the assistant are doing">
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${inputCls} !w-auto`} aria-label="Window">
          <option value={1}>Today</option><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option>
        </select>
      </PageHeader>
      <ErrorNote error={a.error} />
      {!d && !a.error && <Skeleton rows={3} className="h-24" />}
      {d && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Orders today" value={d.today.orders} hint={d.date} icon="bag" />
            <Stat label="Revenue today" value={rs(d.today.revenue)} hint="cancelled orders excluded" icon="cash" tone="green" />
            <Stat label="Needs a person" value={d.today.open_escalations} hint="open escalations" icon="alert" tone="rose" />
            <Stat label="Payments to check" value={d.today.awaiting_payment_check} hint="advance not verified" icon="shield" tone="amber" />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Chats" value={d.bot.conversations} hint={`last ${d.window_days} day(s)`} icon="inbox" tone="sky" />
            <Stat label="Became orders" value={`${d.bot.conversion_rate}%`} hint={`${d.bot.converted} of ${d.bot.conversations} chats`} icon="spark" tone="green" />
            <Stat label="Escalation rate" value={`${d.bot.escalation_rate}%`} hint={`${d.bot.escalated} chats handed over`} icon="users" tone="rose" />
            <Stat label="Bot reply time" value={seconds(d.bot.avg_response_ms)} hint={`p90 ${seconds(d.bot.p90_response_ms)} · ${d.bot.answers} replies`} icon="clock" tone="amber" />
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <Card className="rise"><h3 className="mb-4 font-display text-lg font-semibold text-stone-900">Top items</h3><Bars rows={d.top_items} labelKey="item" valueKey="qty" /></Card>
            <Card className="rise"><h3 className="mb-4 font-display text-lg font-semibold text-stone-900">Orders by area</h3><Bars rows={d.orders_by_area} labelKey="area" valueKey="orders" /></Card>
          </div>
          <Card className="rise">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-stone-900">AI model usage</h3>
              <p className="text-xs text-stone-500">Free tiers: the assistant switches provider when one is rate-limited.</p>
            </div>
            {Object.keys(d.llm).length === 0 && <div className="py-6 text-center text-sm text-stone-500">No model calls recorded yet.</div>}
            <div className="grid gap-3 lg:grid-cols-2">
              {Object.entries(d.llm).map(([name, u]) => (
                <div key={name} className="space-y-3 rounded-2xl bg-white/60 p-4 ring-1 ring-stone-900/5">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold capitalize text-stone-900">{name.replace('_', ' ')}</span><span className="tnum text-xs text-stone-500">{u.today.requests} requests · {u.today.errors} errors · {u.today.served_as_fallback} as fallback</span></div>
                  {u.limits.tokens_per_day && <Meter label="Tokens today" used={u.today.input_tokens + u.today.output_tokens} limit={u.limits.tokens_per_day} pct={u.percent_of_limit.tokens_per_day ?? 0} />}
                  {u.limits.requests_per_day && <Meter label="Requests today" used={u.today.requests} limit={u.limits.requests_per_day} pct={u.percent_of_limit.requests_per_day ?? 0} />}
                  {u.last_error && <div className="text-xs text-amber-700">Last error: {u.last_error}</div>}
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
