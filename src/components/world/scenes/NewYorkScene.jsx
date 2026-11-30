import { Glitter, ShootingStar, Stars, StringLights, Swag, WindowFrame } from './shared'

// Welt 2: New York – Café, Rockefeller-Baum vor 30 Rock, Kino, Eisbahn, Taxi & Flugzeug
export default function NewYorkScene() {
  const tiers = [
    'M200 262 L160 330 Q180 338 200 332 Q220 338 240 330 Z',
    'M200 296 L142 400 Q171 412 200 404 Q229 412 258 400 Z',
    'M200 350 L124 482 Q162 496 200 486 Q238 496 276 482 Z',
    'M200 416 L110 566 Q155 580 200 570 Q245 580 290 566 Z',
  ]
  return (
    <svg viewBox="0 0 400 760" className="scene-svg" aria-hidden="true">
      <rect x="-400" y="-40" width="1200" height="840" className="sky" />
      <Stars items={[[24, 40, 2], [120, 60], [290, 34, 2], [380, 60], [60, 160, 2], [350, 190, 2]]} />
      <g transform="translate(110 50)">
        <ShootingStar delay="4s" />
      </g>

      {/* Skyline im Hintergrund */}
      <g className="skyline">
        <path d="M24 420 V190 H34 V160 H44 V132 H50 V90 H54 V132 H60 V160 H70 V190 H80 V420 Z" />
        <path d="M84 420 V270 H124 V420 Z" />
        <path d="M326 420 V210 Q326 180 346 160 Q366 180 366 210 V420 Z" />
        <path d="M346 160 V128" />
        <path d="M334 202 Q346 188 358 202 M336 186 Q346 174 356 186" />
        <path d="M276 420 V250 H316 V420 Z" />
        <path d="M370 420 V280 H400 V420 Z" />
      </g>

      {/* Flugzeug mit Banner */}
      <g className="nyc-plane">
        <Airplane />
        <path d="M-2 0 H-18" className="ink thin" />
        <path d="M-18 -10 h-84 l6 10 l-6 10 h84 Z" className="paper" />
        <text x="-58" y="5" textAnchor="middle" className="hand-text small">DE ✈ USA</text>
      </g>

      {/* 30 Rock */}
      <path d="M140 640 V128 H150 V100 H168 V78 H232 V100 H250 V128 H260 V640 Z" className="paper" />
      {[156, 172, 188, 212, 228, 244].map((x) => (
        <path key={x} d={`M${x} 196 V560`} className="ink thin faint" />
      ))}
      <path d="M168 78 V58 M232 78 V58 M200 78 V40" className="ink thin" />
      <circle cx="200" cy="38" r="3.5" className="beacon" />
      <WindowFrame world="newyork" i={4} sill={false} pad={3} />
      <WindowFrame world="newyork" i={5} sill={false} pad={3} />

      {/* Brownstone links */}
      <path d="M10 368 H120 V640 H10 Z" className="paper" />
      <path d="M4 368 H126 V352 H4 Z" className="paper roof-pink" />
      <path d="M8 352 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q4 -4 6 0" className="garland-green" />
      <StringLights points={[[10, 376], [120, 376]]} count={9} r={2.8} sag={0} />
      {[0, 1, 2, 3].map((i) => (
        <WindowFrame key={i} world="newyork" i={i} />
      ))}
      {[[17, 534], [65, 534]].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="48" height="30" className="paper" />
          <rect x={x + 5} y={y + 5} width="38" height="20" className="win-warm" />
          <path d={`M${x + 24} ${y + 5} v20`} className="ink thin" />
        </g>
      ))}
      <path d="M36 640 V590 a20 20 0 0 1 40 0 V640" className="paper" />
      <path d="M42 640 V592 a14 14 0 0 1 28 0 V640" className="door-wood" />
      <circle cx="56" cy="602" r="8" className="wreath-ring" />
      <path d="M28 640 h56 v6 h-56 Z M22 646 h68 v6 h-68 Z" className="paper" />

      {/* Apartmenthaus rechts mit Feuertreppe & Wassertank */}
      <path d="M282 330 H394 V640 H282 Z" className="paper" />
      <path d="M278 330 H398 V318 H278 Z" className="paper roof-pink" />
      <g>
        <path d="M352 318 V296 M376 318 V296" className="ink thin" />
        <path d="M346 296 h36 v-22 q-18 -12 -36 0 Z" className="paper" />
        <path d="M346 284 h36" className="ink thin" />
      </g>
      <StringLights points={[[282, 338], [394, 338]]} count={10} r={2.8} sag={0} />
      <WindowFrame world="newyork" i={10} />
      <WindowFrame world="newyork" i={11} />
      {[[294, 498], [344, 498], [294, 558], [344, 558]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="38" height="40" className="paper" />
          <rect x={x + 4} y={y + 4} width="30" height="32" className={(x + y) % 3 ? 'win-warm' : 'win-dark'} />
          <path d={`M${x + 19} ${y + 4} v32 M${x + 4} ${y + 20} h30`} className="ink thin" />
        </g>
      ))}
      {/* Feuertreppe */}
      <path d="M288 486 h100 M288 546 h100 M292 486 l40 60 M384 486 v8 M288 486 v8 M288 546 v8 M388 546 v8" className="ink thin" />
      <path d="M288 480 v6 M296 480 v6 M304 480 v6 M312 480 v6 M320 480 v6 M328 480 v6 M336 480 v6 M344 480 v6 M352 480 v6 M360 480 v6 M368 480 v6 M376 480 v6 M384 480 v6" className="ink thin faint" />
      <circle cx="330" cy="612" r="9" className="wreath-ring" />
      <path d="M318 640 V606 H342 V640" className="door-wood" />

      {/* Lichter-Girlanden über der Straße */}
      <Swag from={[120, 380]} to={[140, 300]} sag={10} count={5} />
      <Swag from={[260, 300]} to={[282, 344]} sag={10} count={5} />

      {/* Der große Rockefeller-Baum */}
      <g>
        {[...tiers].reverse().map((d, i) => (
          <path key={i} d={d} className="tree" />
        ))}
        {tiers.map((d, i) => (
          <path key={'o' + i} d={d} className="ink" />
        ))}
        <path d="M166 326 Q200 342 234 322 M148 394 Q200 420 254 390 M130 476 Q200 506 272 470 M116 558 Q200 590 286 552" className="garland" />
        <rect x="190" y="574" width="20" height="24" className="paper" />
        <StringLights points={[[162, 314], [238, 310]]} count={5} r={3.4} sag={0} />
        <StringLights points={[[146, 382], [256, 378]]} count={7} r={3.4} sag={0} />
        <StringLights points={[[130, 456], [272, 452]]} count={9} r={3.4} sag={0} />
        <StringLights points={[[118, 538], [284, 534]]} count={11} r={3.4} sag={0} />
        <path d="M200 424 V398" className="ink thin" />
        <WindowFrame world="newyork" i={6} pad={3} />
        <g className="tree-star">
          <path d="M200 226 L208 248 L231 248 L212 262 L219 284 L200 270 L181 284 L188 262 L169 248 L192 248 Z" className="star-fill" />
        </g>
      </g>

      {/* Straße mit Taxi */}
      <path d="M-400 640 H800 V650 H-400 Z" className="paper" />
      <path d="M-400 650 H800 V684 H-400 Z" className="road" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M${-390 + i * 72} 667 h34`} className="lane" />
      ))}
      <g className="taxi">
        <Taxi />
      </g>

      {/* Plaza mit Eisbahn */}
      <path d="M-400 684 H800 V800 H-400 Z" className="ground" />
      <ellipse cx="200" cy="720" rx="168" ry="30" className="rink" />
      <ellipse cx="200" cy="720" rx="156" ry="23" className="ink thin faint" />
      <text x="200" y="728" textAnchor="middle" className="hand-text rink-text">Rockefeller Center</text>
      <path id="skate-path" d="M58 720 A142 20 0 1 0 342 720 A142 20 0 1 0 58 720" fill="none" />
      <Skater color="var(--accent)" dur="11s" />
      <Skater color="var(--sky-light)" dur="14s" begin="-6s" />
      {/* Laternen */}
      {[20, 362].map((x) => (
        <g key={x}>
          <path d={`M${x} 700 V650 q0 -8 8 -8`} className="ink" />
          <circle cx={x + 10} cy={646} r={11} className="lamp-glow" />
          <rect x={x + 5} y={640} width="10" height="10" rx="2" className="paper" />
        </g>
      ))}

      <Glitter
        items={[
          [200, 222, 8], [150, 300, 5, 'white'], [252, 360, 6], [136, 450, 5, 'white'], [266, 520, 6, 'white'], [200, 540, 6],
          [60, 300, 6, 'white'], [340, 260, 6], [110, 250, 5], [30, 520, 5, 'white'], [390, 470, 5], [330, 700, 6, 'white'], [80, 714, 5],
        ]}
      />
    </svg>
  )
}

function Skater({ color, dur, begin = '0s' }) {
  return (
    <g>
      <g transform="translate(0 -16) scale(0.9)">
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

/** Verkehrsflugzeug in Seitenansicht, Nase zeigt nach rechts (ca. 96 × 34) */
export function Airplane() {
  return (
    <g>
      {/* Seitenleitwerk */}
      <path d="M4 -6 L-2 -26 Q-1 -29 3 -28 L22 -7 Z" className="paper" />
      <path d="M2 -24 l10 12" className="ink thin faint" />
      {/* Höhenleitwerk */}
      <path d="M2 -2 L-10 -6 L-8 -1 L8 2 Z" className="paper" />
      {/* Rumpf */}
      <path d="M0 -4 C0 -8 6 -10 16 -10 H78 C88 -10 95 -5 97 0 C95 5 88 7 78 7 H16 C6 7 0 4 0 -4 Z" className="paper" />
      {/* Cockpit */}
      <path d="M84 -7 C89 -6 92 -4 94 -1 H85 Z" className="sky-glass" />
      {/* Fenster */}
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={24 + i * 6.5} cy="-3" r="1.6" className="sky-glass" />
      ))}
      {/* Streifen */}
      <path d="M8 2 H90" className="ink thin" style={{ stroke: 'var(--accent)', strokeWidth: 2.4 }} />
      {/* Tragfläche + Triebwerk */}
      <path d="M38 2 L26 20 Q25 23 29 23 H34 L60 3 Z" className="paper" />
      <ellipse cx="44" cy="10" rx="8" ry="3.6" className="paper" />
      <path d="M36 10 h-3" className="ink thin" />
    </g>
  )
}

/** New Yorker Taxi in Seitenansicht (ca. 76 × 32), fährt nach rechts */
export function Taxi() {
  return (
    <g transform="scale(0.8)">
      <path d="M2 0 H74 Q76 0 76 -3 V-12 Q76 -15 72 -15 L60 -16 L50 -28 H24 L14 -16 L5 -15 Q2 -15 2 -12 Z" className="taxi-body" />
      <path d="M26 -25 H37 V-17 H18 Z M40 -25 H49 L57 -17 H40 Z" className="sky-glass" />
      <rect x="29" y="-36" width="16" height="8" rx="2" className="taxi-sign" />
      <text x="37" y="-29.5" textAnchor="middle" className="taxi-sign-text">TAXI</text>
      <path d="M4 -8 H74" className="ink thin" style={{ stroke: 'var(--accent)', strokeWidth: 3 }} />
      <path d="M38 -16 V0" className="ink thin" />
      <circle cx="18" cy="1" r="7" className="wheel" />
      <circle cx="58" cy="1" r="7" className="wheel" />
      <circle cx="18" cy="1" r="2.5" className="hub" />
      <circle cx="58" cy="1" r="2.5" className="hub" />
      <circle cx="73" cy="-10" r="2.2" className="headlight" />
    </g>
  )
}
