import { motion } from 'framer-motion'

/**
 * Spezial-Öffnung für Vlog-Türchen (Tag 3):
 * Klappe schlägt zu → Blitz → Polaroid mit Foto wirbelt rein → REC blinkt → Herzen fliegen.
 * Dauer ≈ 4,2 s (WorldLayer wartet VLOG_OPEN_MS).
 */
export const VLOG_OPEN_MS = 4300

export default function VlogOpen({ door }) {
  const hearts = Array.from({ length: 18 }, (_, i) => i)
  return (
    <motion.div className="vo-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      {/* 1 · Filmklappe */}
      <motion.div
        className="vo-clap"
        initial={{ scale: 0.3, rotate: -14, opacity: 0 }}
        animate={{ scale: [0.3, 1.05, 1, 1, 0.6], rotate: [-14, 3, 0, 0, 8], opacity: [0, 1, 1, 1, 0] }}
        transition={{ duration: 1.5, times: [0, 0.25, 0.35, 0.8, 1] }}
      >
        <motion.div
          className="vo-clap-top"
          initial={{ rotate: -32 }}
          animate={{ rotate: [-32, -32, 0, -6, 0] }}
          transition={{ duration: 1.0, times: [0, 0.45, 0.62, 0.72, 0.8] }}
        />
        <div className="vo-clap-body">
          <div className="vo-clap-row"><span>SZENE</span><b>Tag {door?.day}</b></div>
          <div className="vo-clap-row"><span>TITEL</span><b>Daily Vlog ♥</b></div>
          <div className="vo-clap-row"><span>FÜR</span><b>Angelina</b></div>
        </div>
      </motion.div>

      {/* 2 · Blitz beim Zuklappen */}
      <motion.div className="vo-flash" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 0.95, 0] }} transition={{ duration: 1.6, times: [0, 0.5, 0.56, 0.8] }} />

      {/* 3 · Polaroid mit Foto */}
      <motion.div
        className="vo-polaroid"
        initial={{ scale: 0, rotate: -200, y: 120, opacity: 0 }}
        animate={{ scale: [0, 1.12, 1, 1, 4], rotate: [-200, 8, -4, -4, 0], y: [120, 0, 0, 0, 0], opacity: [0, 1, 1, 1, 0] }}
        transition={{ delay: 1.35, duration: 2.9, times: [0, 0.22, 0.32, 0.86, 1], ease: 'easeOut' }}
      >
        <div className="vo-photo">
          {door?.thumb && <img src={door.thumb} alt="" />}
          <span className="vo-rec"><i /> REC</span>
          <span className="vo-date">{door?.day}. DEZ</span>
        </div>
        <div className="vo-caption">Daily Vlog für dich ♥</div>
      </motion.div>

      {/* 4 · Herzen + Funkeln */}
      {hearts.map((i) => {
        const a = (i / hearts.length) * Math.PI * 2
        const r = 150 + (i % 3) * 40
        return (
          <motion.span
            key={i}
            className="vo-heart"
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
            animate={{ opacity: [0, 1, 0], x: Math.cos(a) * r, y: Math.sin(a) * r - 30, scale: [0.3, 1.2, 0.9], rotate: (i % 2 ? 1 : -1) * 40 }}
            transition={{ delay: 1.75 + (i % 4) * 0.07, duration: 1.4, ease: 'easeOut' }}
          >
            {i % 3 === 0 ? '✦' : '♥'}
          </motion.span>
        )
      })}
    </motion.div>
  )
}
