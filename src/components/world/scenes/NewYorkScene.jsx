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
      <rect x="-20" y="-20" width="440" height="800" className="sky" />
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
        <path d="M0 0 l38 -6 l10 -10 l6 2 l-6 10 l20 -2 l4 -6 h4 l-2 10 l-74 12 Z" className="paper" />
        <path d="M-6 2 h-14" className="ink thin" />
        <path d="M-20 -8 h-92 v20 h92 Z" className="paper" />
        <text x="-66" y="6" textAnchor="middle" className="hand-text small">DE ✈ USA</text>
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
      <path d="M-10 640 H410 V650 H-10 Z" className="paper" />
      <path d="M-10 650 H410 V684 H-10 Z" className="road" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${10 + i * 72} 667 h34`} className="lane" />
      ))}
      <g className="taxi">
        <g transform="scale(0.8)">
          <path d="M0 0 h70 v-14 l-12 -2 l-10 -14 h-26 l-10 14 l-12 2 Z" className="taxi-body" />
          <path d="M24 -28 h18 l8 12 h-34 Z" className="paper" />
          <rect x="28" y="-36" width="12" height="7" rx="1.5" className="paper" />
          <circle cx="16" cy="2" r="7" className="wheel" />
          <circle cx="54" cy="2" r="7" className="wheel" />
          <circle cx="68" cy="-10" r="2.5" className="headlight" />
        </g>
      </g>

      {/* Plaza mit Eisbahn */}
      <path d="M-10 684 H410 V770 H-10 Z" className="ground" />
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
