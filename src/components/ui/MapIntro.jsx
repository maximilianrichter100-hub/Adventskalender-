import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/** Vorgeschichte: Karte DE ↔ New York, Kilometer zählen hoch, ein Brief fliegt rüber */
export default function MapIntro({ onDone }) {
  const [km, setKm] = useState(0)
  const [line, setLine] = useState(0)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const start = performance.now()
    let raf
    const tick = (t) => {
      const k = Math.min(1, (t - start - 600) / 1800)
      setKm(Math.max(0, Math.round(6250 * (1 - Math.pow(1 - k, 3)))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const t1 = setTimeout(() => setLine(1), 2600)
    const t2 = setTimeout(() => done.current(), 6200)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  return (
    <motion.div className="map-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.15 }} transition={{ duration: 0.6 }} onClick={onDone}>
      <svg viewBox="0 0 360 300" className="map-svg">
        {/* Kontinente, grob gezeichnet */}
        <path d="M14 70 Q40 40 86 52 Q120 44 128 74 Q118 100 126 128 Q100 150 84 186 Q70 168 58 150 Q30 136 22 108 Q8 92 14 70 Z" className="map-land" />
        <path d="M250 58 Q280 40 316 50 Q346 62 340 92 Q330 112 306 116 Q296 140 276 150 Q262 128 252 120 Q236 98 250 58 Z" className="map-land" />
        {[[150, 110], [190, 140], [170, 180], [215, 100], [205, 200], [140, 220]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} q6 -5 12 0 q6 5 12 0`} className="map-wave" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
        {/* Route */}
        <path id="route" d="M292 92 Q200 -6 104 104" className="map-route" />
        {/* Pins */}
        <g className="map-pin" style={{ animationDelay: '0.2s' }}>
          <circle cx="292" cy="92" r="6" />
          <text x="292" y="122" textAnchor="middle" className="map-label">ich · DE</text>
        </g>
        <g className="map-pin" style={{ animationDelay: '0.5s' }}>
          <circle cx="104" cy="104" r="6" />
          <text x="104" y="134" textAnchor="middle" className="map-label">du · New York</text>
        </g>
        {/* Brief fliegt */}
        <g opacity="0">
          <set attributeName="opacity" to="1" begin="2.8s" fill="freeze" />
          <g transform="translate(-17 -11) scale(1.4)">
            <rect width="24" height="16" rx="2" className="map-env" />
            <path d="M0 0 L12 9 L24 0" className="map-env-line" />
          </g>
          <animateMotion dur="2.6s" begin="2.8s" fill="freeze" rotate="0" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.2 1">
            <mpath href="#route" />
          </animateMotion>
        </g>
      </svg>
      <div className="map-km">{km.toLocaleString('de-DE')} km</div>
      <motion.p className="map-text" key={line} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        {line === 0 ? 'So weit sind wir gerade auseinander …' : '… aber heute kommt Post für dich ✉'}
      </motion.p>
    </motion.div>
  )
}
