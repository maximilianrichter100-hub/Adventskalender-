import { motion } from 'framer-motion'
import DoorLayout from '../DoorLayout'

/** Platzhalter: Türchen ist noch in Arbeit und öffnet sich heute später */
export default function LaterDoor({ door }) {
  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[420px]">
        <div className="relative overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_50%_30%,#2c3458,#141a33_75%)] px-6 py-10 text-center text-white shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          {[...Array(16)].map((_, i) => (
            <motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-white/70" style={{ left: `${(i * 37) % 100}%` }} initial={{ y: -10 }} animate={{ y: 520 }} transition={{ duration: 6 + (i % 4), repeat: Infinity, delay: i * 0.4, ease: 'linear' }} />
          ))}
          <div className="relative mx-auto h-28 w-28">
            <motion.div className="absolute inset-0 grid place-items-center text-[78px]" animate={{ rotate: [-8, 8, -8], y: [0, -6, 0] }} transition={{ duration: 2.2, repeat: Infinity }}>
              🎁
            </motion.div>
            <motion.div className="absolute -right-3 -top-2 text-[38px]" animate={{ rotate: [0, -40, 0] }} transition={{ duration: 0.6, repeat: Infinity }}>
              🔨
            </motion.div>
            {[0, 1, 2].map((i) => (
              <motion.span key={i} className="absolute text-[18px]" style={{ left: `${20 + i * 30}%`, top: '-10%' }} animate={{ y: [0, -20], opacity: [0, 1, 0] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.4 }}>
                ✨
              </motion.span>
            ))}
          </div>
          <p className="relative mt-6 text-[12px] font-extrabold uppercase tracking-[.25em] text-[#ffd27a]">Psst … noch in Arbeit</p>
          <h1 className="relative mt-2 font-hand text-[36px] font-bold leading-tight">Dein Türchen öffnet sich heute etwas später ♥</h1>
          <p className="relative mt-3 text-[15px] font-semibold leading-relaxed text-white/85">Maxi bastelt gerade noch an etwas ganz Besonderem für dich und braucht ein kleines bisschen länger. Schau später nochmal vorbei – es lohnt sich!</p>
          <motion.div className="relative mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[13px] font-bold" animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity }}>
            ⏳ Wird gerade fertig gemacht …
          </motion.div>
        </div>
      </div>
    </DoorLayout>
  )
}
