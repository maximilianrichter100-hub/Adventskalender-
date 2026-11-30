import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { TYPE_ICON } from './Door'

/** Großer Öffnen-Effekt: Das Türchen kommt groß nach vorne und die Läden schwingen langsam auf */
export default function BigDoorOpen({ day, door }) {
  const Icon = TYPE_ICON[door?.type] || Heart
  return (
    <motion.div className="bigdoor-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <motion.div
        className="bigdoor"
        initial={{ scale: 0.2, y: 80, rotate: -6 }}
        animate={{ scale: [0.2, 1.08, 1, 1, 6], y: [80, 0, 0, 0, 0], rotate: [-6, 2, 0, 0, 0], opacity: [1, 1, 1, 1, 0] }}
        transition={{ duration: 2.4, times: [0, 0.22, 0.32, 0.78, 1], ease: 'easeInOut' }}
      >
        <div className="bigdoor-rays" />
        <div className="bigdoor-inside">
          {door?.thumb ? <img src={door.thumb} alt="" className="bigdoor-img" /> : null}
          <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 1.05, duration: 0.6 }} style={{ position: 'absolute' }}>
            <Icon className="w-16 h-16" strokeWidth={2} />
          </motion.div>
        </div>
        <div className="bigdoor-shutter left" />
        <div className="bigdoor-shutter right" />
        <div className="bigdoor-tag">{day}</div>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          return (
            <motion.span
              key={i}
              className="bigdoor-spark"
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
              animate={{ opacity: [0, 1, 0], x: Math.cos(a) * 170, y: Math.sin(a) * 170, scale: [0.4, 1.3, 0.8] }}
              transition={{ delay: 1.1 + (i % 3) * 0.06, duration: 1 }}
            >
              {i % 2 ? '♥' : '✦'}
            </motion.span>
          )
        })}
      </motion.div>
    </motion.div>
  )
}
