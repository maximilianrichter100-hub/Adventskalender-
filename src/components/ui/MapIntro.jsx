import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// Vorgeschichte: gezeichnete Atlantik-Karte (Nordamerika links, Europa rechts),
// Kilometer zählen hoch, ein Brief fliegt von Rottweil nach New York.
const NY = [112, 112]
const DE = [300, 104]

export default function MapIntro({ onDone }) {
  const [km, setKm] = useState(0)
  const [line, setLine] = useState(0)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const start = performance.now()
    let raf
    const tick = (t) => {
      const k = Math.min(1, (t - start - 700) / 1800)
      setKm(Math.max(0, Math.round(6250 * (1 - Math.pow(1 - k, 3)))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const t1 = setTimeout(() => setLine(1), 2700)
    const t2 = setTimeout(() => done.current(), 6400)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  return (
    <motion.div className="map-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.15 }} transition={{ duration: 0.6 }} onClick={() => done.current()}>
      <div className="map-frame">
        <svg viewBox="0 0 360 230" className="map-svg">
          <defs>
            <filter id="map-sketch">
              <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="2.2" />
            </filter>
            <clipPath id="map-clip">
              <rect x="0" y="0" width="360" height="230" rx="10" />
            </clipPath>
          </defs>
          <g clipPath="url(#map-clip)">
            <rect width="360" height="230" className="map-sea" />
            {/* Breitengrade */}
            {[40, 90, 140, 190].map((y) => (
              <path key={y} d={`M0 ${y} Q180 ${y - 10} 360 ${y}`} className="map-grid" />
            ))}
            {[70, 150, 230, 310].map((x) => (
              <path key={x} d={`M${x} 0 Q${x - 8} 115 ${x} 230`} className="map-grid" />
            ))}
            <g filter="url(#map-sketch)">
              {/* Grönland */}
              <path d="M150 -4 L206 -4 Q214 14 200 30 Q186 46 172 44 Q160 30 154 16 Z" className="map-land" />
              {/* Nordamerika (Ostküste) */}
              <path
                d="M-10 12 L84 10 Q104 8 112 22 L120 36 Q138 40 142 54 Q136 64 126 66 L132 74 Q126 82 118 84 L114 94 Q112 104 112 110 L108 116 Q102 126 104 136 L98 146 Q94 160 102 178 Q104 188 98 190 Q86 176 82 164 Q70 158 56 162 Q40 170 26 168 Q10 172 -10 170 Z"
                className="map-land"
              />
              <path d="M128 60 Q138 56 146 62 Q140 70 130 68 Z" className="map-land" />
              {/* Großbritannien & Irland */}
              <path d="M262 66 Q256 56 262 48 Q270 42 272 54 L276 64 Q280 78 274 88 Q266 92 260 88 Q264 80 262 72 Z" className="map-land" />
              <path d="M248 70 Q244 62 250 60 Q256 62 254 72 Q250 78 248 70 Z" className="map-land" />
              {/* Europa */}
              <path
                d="M266 140 Q258 132 262 120 Q270 114 276 116 L280 108 Q272 102 278 96 L286 94 L292 86 L300 80 Q296 64 304 50 Q312 34 326 24 Q340 16 370 14 L370 170 Q352 166 340 158 Q334 168 326 176 Q322 166 326 156 Q316 150 306 148 Q300 140 292 142 Q284 152 276 150 Z"
                className="map-land"
              />
              {/* Nordafrika */}
              <path d="M246 196 Q252 170 270 162 Q300 158 330 166 Q350 172 370 170 L370 240 L240 240 Z" className="map-land" />
            </g>
            <text x="190" y="170" textAnchor="middle" className="map-sea-label">Atlantik</text>
            {/* Windrose */}
            <g transform="translate(206 206)" className="map-compass">
              <path d="M0 -14 L3 0 L0 14 L-3 0 Z M-14 0 L0 -3 L14 0 L0 3 Z" />
              <text x="0" y="-17" textAnchor="middle">N</text>
            </g>
            {/* Route */}
            <path id="route" d={`M${DE[0]} ${DE[1]} Q210 10 ${NY[0]} ${NY[1]}`} className="map-route" />
            <g className="map-pin" style={{ animationDelay: '0.3s' }}>
              <circle cx={DE[0]} cy={DE[1]} r="5.5" />
            </g>
            <g className="map-pin" style={{ animationDelay: '0.6s' }}>
              <circle cx={NY[0]} cy={NY[1]} r="5.5" />
            </g>
            <text x={DE[0] + 2} y={DE[1] + 22} textAnchor="middle" className="map-label">ich</text>
            <text x={NY[0] - 30} y={NY[1] + 4} textAnchor="middle" className="map-label">du</text>
            {/* Brief */}
            <g opacity="0">
              <set attributeName="opacity" to="1" begin="2.9s" fill="freeze" />
              <g transform="translate(-14 -9) scale(1.2)">
                <rect width="24" height="16" rx="2" className="map-env" />
                <path d="M0 0 L12 9 L24 0" className="map-env-line" />
              </g>
              <animateMotion dur="2.6s" begin="2.9s" fill="freeze" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.2 1">
                <mpath href="#route" />
              </animateMotion>
            </g>
          </g>
        </svg>
      </div>
      <div className="map-km">{km.toLocaleString('de-DE')} km</div>
      <motion.p className="map-text" key={line} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        {line === 0 ? 'So weit sind wir gerade auseinander …' : '… aber heute kommt Post für dich ✉'}
      </motion.p>
    </motion.div>
  )
}
