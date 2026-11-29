import { Plane } from 'lucide-react'

/** Eleganter Fortschrittsbalken DE ✈ USA */
export default function FlightBar({ progress, compact = false }) {
  const pct = Math.round(progress * 1000) / 10
  return (
    <div className={compact ? 'w-full' : 'w-full'}>
      <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-white/70 mb-2">
        <span>🇩🇪 DE</span>
        <span>USA 🇺🇸</span>
      </div>
      <div className="relative h-2.5 rounded-full bg-white/10 border border-white/10">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gold-500/70 via-gold-400 to-gold-300 shadow-[0_0_12px_rgba(255,210,122,0.6)]"
          style={{ width: `${pct}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-[2px] pointer-events-none">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="w-[3px] h-[3px] rounded-full bg-white/25" />
          ))}
        </div>
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-[left] duration-1000"
          style={{ left: `${Math.min(97, Math.max(3, pct))}%` }}
        >
          <div className="grid place-items-center w-7 h-7 rounded-full bg-night-900/90 border border-gold-400/70 shadow-[0_0_14px_rgba(255,210,122,0.7)]">
            <Plane className="w-3.5 h-3.5 text-gold-300 rotate-45" strokeWidth={2.4} />
          </div>
        </div>
      </div>
    </div>
  )
}
