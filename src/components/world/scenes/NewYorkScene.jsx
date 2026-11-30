import { Stars, StringLights, WindowFrame } from './shared'

// Welt 3: Little New York – Café, Kino, Gate JFK, Skyline, Taxi & Flugzeug
export default function NewYorkScene() {
  return (
    <svg viewBox="0 0 400 760" className="scene-svg" aria-hidden="true">
      <rect x="-20" y="-20" width="440" height="800" className="sky" />
      <Stars items={[[24, 40, 2], [140, 70], [250, 34, 2], [380, 60], [200, 120, 2]]} />

      {/* Skyline im Hintergrund */}
      <g className="skyline">
        <path d="M30 400 V170 H40 V140 H50 V112 H56 V70 H60 V112 H66 V140 H76 V170 H86 V400 Z" />
        <path d="M92 400 V240 H130 V400 Z" />
        <path d="M134 400 V200 H160 V400 Z" />
        <path d="M292 400 V190 Q292 160 312 140 Q332 160 332 190 V400 Z" />
        <path d="M312 140 V108" />
        <path d="M300 182 Q312 168 324 182 M302 166 Q312 154 322 166" />
        <path d="M338 400 V230 H380 V400 Z" />
        <path d="M262 400 V260 H290 V400 Z" />
      </g>

      {/* Flugzeug mit Banner */}
      <g className="nyc-plane">
        <path d="M0 0 l38 -6 l10 -10 l6 2 l-6 10 l20 -2 l4 -6 h4 l-2 10 l-74 12 Z" className="paper" />
        <path d="M-6 2 h-14" className="ink thin" />
        <path d="M-20 -8 h-92 v20 h92 Z" className="paper" />
        <text x="-66" y="6" textAnchor="middle" className="hand-text small">DE ✈ USA</text>
      </g>

      {/* Café (Brownstone) */}
      <path d="M14 344 H140 V640 H14 Z" className="paper brick" />
      <path d="M10 344 H144 V332 H10 Z" className="paper" />
      <WindowFrame world="newyork" i={0} />
      <WindowFrame world="newyork" i={1} />
      <WindowFrame world="newyork" i={2} />
      <g>
        <circle cx="105" cy="478" r="22" className="paper" />
        <text x="105" y="484" textAnchor="middle" className="hand-text">Café</text>
        <path d="M100 466 q2 -6 0 -10 M108 466 q2 -6 0 -10" className="ink thin steam" />
      </g>
      {/* Markise */}
      <path d="M10 520 H144 L136 546 H18 Z" className="paper" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${20 + i * 21} 520 h11 l-1 26 h-10 Z`} className="awning" />
      ))}
      <path d="M18 546 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0" className="ink thin" />
      <path d="M58 640 V572 a18 18 0 0 1 36 0 V640" className="paper" />
      <path d="M50 640 h52 v8 h-52 Z" className="paper" />

      {/* Kino */}
      <path d="M150 300 H262 V640 H150 Z" className="paper" />
      <path d="M150 300 L206 262 L262 300" className="paper" />
      <circle cx="206" cy="286" r="7" className="star-fill" />
      <rect x="146" y="336" width="120" height="44" rx="6" className="marquee" />
      <text x="206" y="366" textAnchor="middle" className="hand-text marquee-text">KINO</text>
      <StringLights points={[[150, 333], [262, 333]]} count={12} r={2.6} sag={0} />
      <StringLights points={[[150, 380], [262, 380]]} count={12} r={2.6} sag={0} />
      <WindowFrame world="newyork" i={3} />
      <WindowFrame world="newyork" i={4} />
      <rect x="162" y="478" width="36" height="50" className="poster" />
      <path d="M180 494 c-6 -8 -14 0 0 12 c14 -12 6 -20 0 -12" className="heart" />
      <rect x="214" y="478" width="36" height="50" className="poster" />
      <path d="M224 500 l8 -8 l8 8 l-8 8 Z" className="star-fill" />
      <path d="M176 640 V556 H236 V640" className="paper" />
      <path d="M206 556 V640" className="ink thin" />

      {/* Gate JFK */}
      <path d="M272 400 H388 V640 H272 Z" className="paper" />
      <rect x="316" y="330" width="28" height="70" className="paper" />
      <path d="M306 330 h48 l-6 -22 h-36 Z" className="tower-cab" />
      <circle cx="330" cy="300" r="4" className="beacon" />
      <rect x="282" y="404" width="96" height="18" rx="4" className="sign-blue" />
      <text x="330" y="418" textAnchor="middle" className="hand-text small sign-text">Gate JFK ✈</text>
      <WindowFrame world="newyork" i={5} />
      <WindowFrame world="newyork" i={6} />
      <WindowFrame world="newyork" i={7} />
      <path d="M282 640 V586 H310 V640 M350 640 V586 H378 V640" className="paper" />

      {/* Gehweg & Straße */}
      <path d="M-10 640 H410 V662 H-10 Z" className="paper" />
      <path d="M-10 662 H410 V770 H-10 Z" className="road" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${10 + i * 72} 712 h40`} className="lane" />
      ))}
      {/* Laternen */}
      {[146, 268].map((x) => (
        <g key={x}>
          <path d={`M${x} 640 V588 q0 -8 8 -8`} className="ink" />
          <circle cx={x + 10} cy={584} r={10} className="lamp-glow" />
          <rect x={x + 5} y={578} width="10" height="10" rx="2" className="paper" />
        </g>
      ))}
      {/* Dampf aus dem Gully */}
      <ellipse cx="96" cy="690" rx="16" ry="4" className="ink thin" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="96" cy="684" r="8" className="steam-puff" style={{ animationDelay: `${i * 1.1}s` }} />
      ))}
      {/* Taxi */}
      <g className="taxi">
        <path d="M0 0 h70 v-14 l-12 -2 l-10 -14 h-26 l-10 14 l-12 2 Z" className="taxi-body" />
        <path d="M24 -28 h18 l8 12 h-34 Z" className="paper" />
        <rect x="28" y="-36" width="12" height="7" rx="1.5" className="paper" />
        <path d="M4 -8 h62" className="ink thin" />
        <circle cx="16" cy="2" r="7" className="wheel" />
        <circle cx="54" cy="2" r="7" className="wheel" />
        <circle cx="68" cy="-10" r="2.5" className="headlight" />
      </g>
    </svg>
  )
}
