import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { config } from '../../config'
import { useNow } from '../../lib/useNow'
import { formatToday, getCountdown, getDailyMessage, getDecemberDay, getTripProgress } from '../../lib/time'
import FlightBar from './FlightBar'

export default function IntroOverlay({ openedCount, onStart }) {
  const now = useNow(1000)
  const cd = getCountdown(now)
  const dDay = getDecemberDay(now)
  const inDecember = dDay >= 1 && dDay <= 31

  return (
    <motion.div
      key="intro"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="fixed inset-0 z-40 flex items-center justify-center px-5 pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+24px)]"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-night-950/50 via-night-950/10 to-night-950/70 pointer-events-none" />
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="glass-strong relative w-full max-w-md rounded-[28px] p-6 sm:p-7 text-white text-center"
      >
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-gold-300 uppercase">
          <Sparkles className="w-3.5 h-3.5" /> Adventskalender 2026
        </div>
        <h1 className="font-display text-[40px] leading-[1.05] font-bold text-gradient-gold drop-shadow">
          {config.recipientName}s Nordpol
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-white/85 italic">„{getDailyMessage(now)}“</p>

        <div className="mt-6 rounded-2xl bg-night-950/40 border border-white/10 p-4">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/55 mb-1.5">Bis wir uns sehen</div>
          {cd.done ? (
            <div className="font-display text-2xl text-gold-300">Heute ist es so weit! ✈</div>
          ) : (
            <div className="flex items-end justify-center gap-3 font-display tabular-nums">
              <TimeUnit value={cd.days} label="Tage" />
              <span className="text-white/30 text-2xl pb-4">·</span>
              <TimeUnit value={cd.hours} label="Std." />
              <span className="text-white/30 text-2xl pb-4">·</span>
              <TimeUnit value={cd.minutes} label="Min." />
            </div>
          )}
          <div className="mt-4">
            <FlightBar progress={getTripProgress(now)} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-left">
          <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/50">Heute</div>
            <div className="text-sm font-semibold">{inDecember ? `${dDay}. Dezember` : formatToday(now)}</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/50">Fortschritt</div>
            <div className="text-sm font-semibold">{openedCount} / 24 Türchen geöffnet</div>
          </div>
        </div>

        <button type="button" onClick={onStart} className="btn-gold mt-6 w-full text-[17px]">
          Ab zum Nordpol ✨
        </button>
      </motion.div>
    </motion.div>
  )
}

function TimeUnit({ value, label }) {
  return (
    <div className="flex flex-col items-center min-w-[56px]">
      <span className="text-4xl font-bold text-white leading-none">{String(value).padStart(2, '0')}</span>
      <span className="mt-1 text-[11px] font-sans font-medium text-white/60">{label}</span>
    </div>
  )
}
