import { Ground, Stars, StringLights, WindowFrame } from './shared'

function GridWindows({ x0, y0, cols, rows, w = 10, h = 14, gx = 18, gy = 24, seed = 1 }) {
  const items = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = (r * 7 + c * 3 + seed) % 4 === 0
      items.push(
        <rect
          key={`${r}-${c}`}
          x={x0 + c * gx}
          y={y0 + r * gy}
          width={w}
          height={h}
          rx="1.5"
          className={lit ? 'win-lit' : 'win-dark'}
          style={lit ? { animationDelay: `${((r + c) * 0.7) % 5}s` } : undefined}
        />,
      )
    }
  }
  return items
}

// Welt 2: Rockefeller Center mit großem Baum und Eisbahn
export default function RockefellerScene() {
  const tiers = [
    'M200 262 L150 342 Q175 352 200 344 Q225 352 250 342 Z',
    'M200 300 L128 420 Q164 434 200 424 Q236 434 272 420 Z',
    'M200 360 L104 520 Q152 536 200 524 Q248 536 296 520 Z',
    'M200 430 L86 584 Q143 600 200 588 Q257 600 314 584 Z',
  ]
  return (
    <svg viewBox="0 0 400 760" className="scene-svg" aria-hidden="true">
      <rect x="-20" y="-20" width="440" height="800" className="sky" />
      <Stars items={[[30, 50], [120, 30, 2], [300, 40, 2], [372, 90], [60, 150, 2]]} />

      {/* Seitliche Gebäude */}
      <path d="M-10 230 H104 V640 H-10 Z" className="paper" />
      <path d="M-10 230 H104" className="ink" />
      <GridWindows x0={8} y0={250} cols={5} rows={15} seed={2} />
      <path d="M296 210 H410 V640 H296 Z" className="paper" />
      <GridWindows x0={306} y0={228} cols={5} rows={16} seed={5} />

      {/* 30 Rock */}
      <path d="M140 640 V110 H150 V82 H168 V60 H232 V82 H250 V110 H260 V640 Z" className="paper" />
      {[156, 172, 188, 212, 228, 244].map((x) => (
        <path key={x} d={`M${x} 250 V640`} className="ink thin faint" />
      ))}
      <path d="M168 60 V40 M232 60 V40 M200 60 V24" className="ink thin" />
      <circle cx="200" cy="22" r="3.5" className="beacon" />
      <WindowFrame world="rockefeller" i={0} sill={false} pad={3} />
      <WindowFrame world="rockefeller" i={1} sill={false} pad={3} />
      <WindowFrame world="rockefeller" i={2} sill={false} pad={3} />
      <WindowFrame world="rockefeller" i={3} sill={false} pad={3} />

      {/* Fahnenreihe */}
      {[18, 48, 78, 322, 352, 382].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 640 V578`} className="ink thin" />
          <path d={`M${x} 580 h18 v12 h-18 Z`} className={`flag flag-${i % 3}`} style={{ animationDelay: `${i * 0.3}s`, transformOrigin: `${x}px 586px` }} />
        </g>
      ))}

      <Ground y={630} bumps={[[-10, 4], [70, 3], [150, 3], [230, 3], [310, 4]]} />

      {/* Der große Baum */}
      <g>
        {[...tiers].reverse().map((d, i) => (
          <path key={i} d={d} className="tree" />
        ))}
        {tiers.map((d, i) => (
          <path key={'o' + i} d={d} className="ink" />
        ))}
        <path d="M156 336 Q200 356 244 330 M136 410 Q200 438 266 404 M114 506 Q200 540 290 500 M96 574 Q200 606 306 570" className="garland" />
        <rect x="188" y="590" width="24" height="26" className="paper" />
        <StringLights points={[[150, 322], [250, 318]]} count={6} r={3.6} sag={0} />
        <StringLights points={[[130, 396], [270, 392]]} count={8} r={3.6} sag={0} />
        <StringLights points={[[112, 478], [288, 474]]} count={10} r={3.6} sag={0} />
        <StringLights points={[[96, 552], [304, 548]]} count={12} r={3.6} sag={0} />
        <path d="M200 478 V432" className="ink thin" />
        <WindowFrame world="rockefeller" i={4} pad={3} />
        {/* Stern */}
        <g className="tree-star">
          <path d="M200 226 L208 248 L231 248 L212 262 L219 284 L200 270 L181 284 L188 262 L169 248 L192 248 Z" className="star-fill" />
        </g>
      </g>

      {/* Eisbahn */}
      <ellipse cx="200" cy="694" rx="188" ry="54" className="rink" />
      <ellipse cx="200" cy="694" rx="176" ry="45" className="ink thin faint" />
      {Array.from({ length: 15 }, (_, i) => {
        const a = Math.PI + (i / 14) * Math.PI
        const x = 200 + Math.cos(a) * 188
        const y = 694 + Math.sin(a) * 54
        return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)} v-12`} className="ink thin" />
      })}
      <text x="200" y="712" textAnchor="middle" className="hand-text rink-text">Rockefeller Center</text>
      <path id="skate-path" d="M40 694 A160 38 0 1 0 360 694 A160 38 0 1 0 40 694" fill="none" />
      <Skater color="var(--accent)" dur="11s" />
      <Skater color="var(--sky-light)" dur="14s" begin="-6s" />
    </svg>
  )
}

function Skater({ color, dur, begin = '0s' }) {
  return (
    <g>
      <g transform="translate(0 -18)">
        <circle cx="0" cy="-10" r="4.5" className="paper" />
        <path d="M-6 -4 L6 -4 L4 8 L-4 8 Z" style={{ fill: color, stroke: 'var(--ink)', strokeWidth: 1.6 }} />
        <path d="M-2 8 l-3 9 M2 8 l4 9 M-6 -2 l-6 5 M6 -2 l6 -4" className="ink thin" />
        <path d="M-5 -13 q5 -6 10 0" style={{ fill: color }} />
      </g>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite">
        <mpath href="#skate-path" />
      </animateMotion>
    </g>
  )
}
