// Small stroke icon set (24x24, Lucide-style paths) so the UI does not rely on emoji.
const PATHS = {
  orders: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3z M9 8h6 M9 12h6',
  inbox: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  alert: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M10.3 21a1.9 1.9 0 0 0 3.4 0',
  menu: 'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5z M9 11h.01 M14 15h.01 M8 15h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
  chart: 'M3 3v18h18 M7 15l4-4 3 3 5-6',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  sound: 'M11 5 6 9H2v6h4l5 4V5z M15.5 8.5a5 5 0 0 1 0 7 M19 5a9 9 0 0 1 0 14',
  mute: 'M11 5 6 9H2v6h4l5 4V5z M22 9l-6 6 M16 9l6 6',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',
  close: 'M18 6 6 18 M6 6l12 12',
  arrow: 'M5 12h14 M13 5l7 7-7 7',
  bag: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z M3 6h18 M16 10a4 4 0 0 1-8 0',
  cash: 'M2 6h20v12H2z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 12h.01 M18 12h.01',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  spark: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
  shield: 'M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6z M9 12l2 2 4-4',
  bot: 'M12 8V4H8 M4 8h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M2 14h2 M20 14h2 M9 13v2 M15 13v2',
}

export function Icon({ name, className = 'h-5 w-5', stroke = 1.7 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name] || PATHS.spark} />
    </svg>
  )
}

// Brand mark: a cupcake on a caramel tile.
export function Logo({ size = 36 }) {
  return (
    <span className="relative inline-flex items-center justify-center rounded-xl text-white shadow-[0_6px_16px_-6px_rgba(174,63,20,.7)]" style={{ width: size, height: size, background: 'linear-gradient(145deg,#e0773a,#ae3f14)' }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: size * 0.58, height: size * 0.58 }}>
        <path d="M5 11h14l-1.6 9H6.6z" />
        <path d="M6 11a6 6 0 0 1 12 0" />
        <path d="M12 3v2" />
        <path d="M9.5 14.5v3 M14.5 14.5v3 M12 14.5v3" />
      </svg>
    </span>
  )
}
