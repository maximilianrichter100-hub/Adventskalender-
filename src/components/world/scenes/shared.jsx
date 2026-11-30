// Gemeinsame Zeichen-Bausteine im Tusche-Stil
import { SLOTS } from '../slots'

export const LIGHT_COLORS = ['var(--accent)', 'var(--gold)', 'var(--sky-light)', 'var(--mint)']

/** Rahmen + Fensterbank um einen Türchen-Slot */
export function WindowFrame({ world, i, sill = true, pad = 5, deco = null }) {
  const s = SLOTS[world][i]
  const x = s.x - pad
  const y = s.y - pad
  const w = s.w + pad * 2
  const h = s.h + pad * 2
  let d
  if (s.shape === 'round') {
    const r = w / 2
    return (
      <g>
        <circle cx={s.x + s.w / 2} cy={s.y + s.h / 2} r={r} className="paper" />
        <circle cx={s.x + s.w / 2} cy={s.y + s.h / 2} r={r - 2.5} className="ink thin" />
        {deco}
      </g>
    )
  }
  if (s.shape === 'arch') {
    const r = w / 2
    d = `M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z`
  } else {
    d = `M${x} ${y} H${x + w} V${y + h} H${x} Z`
  }
  return (
    <g>
      <path d={d} className="paper" />
      {sill && (
        <path
          d={`M${x - 6} ${y + h} h${w + 12} v6 h-${w + 12} Z`}
          className="paper"
        />
      )}
      {deco}
    </g>
  )
}

/** Lichterkette entlang einer Linie */
export function StringLights({ points, count = 14, r = 4, sag = 8 }) {
  const dots = []
  for (let seg = 0; seg < points.length - 1; seg++) {
    const [x1, y1] = points[seg]
    const [x2, y2] = points[seg + 1]
    for (let k = 0; k < count; k++) {
      const t = k / count
      const x = x1 + (x2 - x1) * t
      const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI * 3) * (sag / 3)
      dots.push([x, y])
    }
  }
  const [lx, ly] = points[points.length - 1]
  dots.push([lx, ly])
  const wire = dots.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return (
    <g>
      <path d={wire} className="ink thin" />
      {dots.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y + 3}
          r={r}
          className="bulb"
          style={{ fill: LIGHT_COLORS[i % 4], animationDelay: `${(i % 5) * 0.37}s` }}
        />
      ))}
    </g>
  )
}

/** Kleine Schneehaube (weißer Bogen mit Tuschelinie) */
export function SnowCap({ x, y, w, h = 7 }) {
  return <path d={`M${x} ${y} q${w / 4} ${-h} ${w / 2} 0 q${w / 4} ${-h} ${w / 2} 0`} className="snowcap" />
}

/** Gezeichneter Tannenbaum */
export function Pine({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -62 L-16 -34 H-8 L-24 -8 H-12 L-30 18 H30 L12 -8 H24 L8 -34 H16 Z" className="tree" />
      <path d="M-14 -36 q6 4 14 0 q8 4 14 0 M-22 -10 q10 5 22 0 q12 5 22 0" className="ink thin" style={{ stroke: '#fff', strokeWidth: 3 }} />
      <rect x="-4" y="18" width="8" height="10" className="paper" />
    </g>
  )
}

/** Funkelnde Sterne im Himmel */
export function Stars({ items }) {
  return items.map(([x, y, r = 3], i) => (
    <path
      key={i}
      className="star"
      style={{ animationDelay: `${(i * 0.53) % 3}s`, transformOrigin: `${x}px ${y}px` }}
      d={`M${x} ${y - r * 2} L${x + r * 0.5} ${y - r * 0.5} L${x + r * 2} ${y} L${x + r * 0.5} ${y + r * 0.5} L${x} ${y + r * 2} L${x - r * 0.5} ${y + r * 0.5} L${x - r * 2} ${y} L${x - r * 0.5} ${y - r * 0.5} Z`}
    />
  ))
}

/** Rauchwölkchen */
export function Smoke({ x, y }) {
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x} cy={y} r={7} className="smoke" style={{ animationDelay: `${i * 0.9}s` }} />
      ))}
    </g>
  )
}

/** Verschneiter Boden */
export function Ground({ y = 640, bumps = [] }) {
  return (
    <g>
      <path
        d={`M-10 ${y} ${bumps.map(([x, h]) => `Q${x} ${y - h} ${x + 40} ${y}`).join(' ')} L410 ${y} V770 H-10 Z`}
        className="ground"
      />
    </g>
  )
}
