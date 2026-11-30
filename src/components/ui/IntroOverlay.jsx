import { motion } from 'framer-motion'
import { Plane } from 'lucide-react'
import { config } from '../../config'
import { useNow } from '../../lib/useNow'
import { formatToday, getCountdown, getDailyMessage, getTripProgress } from '../../lib/time'

export default function IntroOverlay({ openedCount, onStart }) {
  const now = useNow(1000)
  const cd = getCountdown(now)
  const pct = Math.round(getTripProgress(now) * 1000) / 10

  return (
    <motion.div
      key="intro"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: 30, transition: { duration: 0.6 } }}
      transition={{ duration: 0.6 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-5 pt-[calc(env(safe-area-inset-top)+var(--banner-h)+20px)] pb-[calc(env(safe-area-inset-bottom)+20px)]"
    >
      <div className="absolute inset-0 intro-veil pointer-events-none" />
      <motion.div
        initial={{ y: 30, rotate: -2, opacity: 0 }}
        animate={{ y: 0, rotate: -1, opacity: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 140, damping: 14 }}
        className="paper-card relative w-full max-w-sm p-6 text-center"
      >
        {/* Schleife oben */}
        <svg viewBox="0 0 120 50" className="absolute -top-8 left-1/2 w-28 -translate-x-1/2" aria-hidden="true">
          <path d="M60 30 c-34 -30 -52 -8 -36 2 c10 6 26 2 36 -2 c34 -30 52 -8 36 2 c-10 6 -26 2 -36 -2 Z" className="bow-fill" />
          <path d="M60 30 c-6 10 -12 16 -18 20 M60 30 c6 10 12 16 18 20" className="ink" />
          <circle cx="60" cy="29" r="5" className="bow-fill" />
        </svg>
        <div className="hand text-[22px] opacity-80 mt-2">Adventskalender 2026</div>
        <h1 className="name-title text-[50px] leading-[1.05] mt-1">{config.recipientName}s</h1>
        <div className="hand text-[30px] leading-none -mt-1">Winterwelt</div>
        <p className="mt-3 text-[15px] font-semibold leading-snug opacity-80">„{getDailyMessage(now)}“</p>

        <div className="paper-inset mt-5 p-3">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] opacity-60">bis wir uns sehen</div>
          {cd.done ? (
            <div className="hand text-[30px]">Heute! ✈</div>
          ) : (
            <div className="mt-1 flex items-end justify-center gap-3 tabular-nums">
              <Unit v={cd.days} l="Tage" />
              <Unit v={cd.hours} l="Std." />
              <Unit v={cd.minutes} l="Min." />
            </div>
          )}
          <div className="mt-3">
            <div className="flex justify-between text-[11px] font-extrabold mb-1.5 opacity-70">
              <span>DE</span>
              <span>USA</span>
            </div>
            <div className="trip-bar">
              <div className="trip-fill" style={{ width: `${pct}%` }} />
              <div className="trip-plane" style={{ left: `${Math.min(96, Math.max(4, pct))}%` }}>
                <Plane className="w-3.5 h-3.5 rotate-45" strokeWidth={2.4} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 flex justify-between gap-2 text-[13px] font-bold">
          <span className="paper-pill">Heute: {formatToday(now)}</span>
          <span className="paper-pill">{openedCount} / 24 offen</span>
        </div>

        <button type="button" onClick={onStart} className="btn-accent mt-5 w-full">
          Los geht’s ✨
        </button>
      </motion.div>
    </motion.div>
  )
}

function Unit({ v, l }) {
  return (
    <div className="flex flex-col items-center min-w-[54px]">
      <span className="hand text-[40px] leading-none">{String(v).padStart(2, '0')}</span>
      <span className="text-[11px] font-bold opacity-60">{l}</span>
    </div>
  )
}
