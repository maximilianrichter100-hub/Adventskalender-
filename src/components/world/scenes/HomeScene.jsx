import { config } from '../../../config'
import { Ground, Pine, Smoke, SnowCap, Stars, StringLights, WindowFrame } from './shared'

// Welt 1: Angelinas Haus – im Stil des gezeichneten Adventshauses
export default function HomeScene({ flapsOpen }) {
  return (
    <svg viewBox="0 0 400 760" className="scene-svg" aria-hidden="true">
      <rect x="-20" y="-20" width="440" height="800" className="sky" />
      <Stars items={[[40, 60], [96, 120, 2], [330, 50], [370, 140, 2], [28, 260, 2], [368, 300, 2.5], [150, 40, 2]]} />
      {/* Mond */}
      <path d="M70 70 a26 26 0 1 0 30 34 a20 20 0 1 1 -30 -34 Z" className="moon" />

      {/* Hügel im Hintergrund */}
      <path d="M-10 600 Q60 545 140 590 Q210 548 290 592 Q350 555 410 585 V660 H-10 Z" className="hill" />
      <Pine x={30} y={600} s={0.8} />
      <Pine x={372} y={598} s={0.9} />

      {/* Seitenflügel (öffnen sich beim Start) */}
      <g className={`flap flap-left ${flapsOpen ? 'is-open' : ''}`}>
        <path d="M70 304 L30 330 L26 655 L70 646 Z" className="paper" />
        <path d="M60 318 L38 334 L35 636 L60 630 Z" className="ink thin" />
      </g>
      <g className={`flap flap-right ${flapsOpen ? 'is-open' : ''}`}>
        <path d="M330 304 L370 330 L374 655 L330 646 Z" className="paper" />
        <path d="M340 318 L362 334 L365 636 L340 630 Z" className="ink thin" />
      </g>

      {/* Schornstein */}
      <rect x="268" y="168" width="30" height="62" className="paper" />
      <SnowCap x={264} y={170} w={38} />
      <Smoke x={283} y={158} />

      {/* Hauskörper + Giebel */}
      <path d="M70 302 L330 302 L331 648 L69 648 Z" className="paper" />
      <path d="M52 308 L200 126 L348 308 Z" className="paper" />
      <path d="M78 296 L200 146 L322 296 Z" className="ink thin" />
      {/* Schnee auf dem Dach */}
      <path d="M50 309 L200 124 L350 309" className="roof-snow" />
      <path d="M50 309 L200 124 L350 309" className="ink" />
      <StringLights points={[[58, 318], [200, 140], [342, 318]]} count={11} r={3.6} />

      {/* Schleife oben */}
      <g className="bow">
        <path d="M200 124 c-34 -30 -52 -8 -36 2 c10 6 26 2 36 -2 c34 -30 52 -8 36 2 c-10 6 -26 2 -36 -2 Z" className="bow-fill" />
        <path d="M200 124 c-6 14 -14 30 -20 44 M200 124 c6 14 12 30 18 44" className="ink" />
        <circle cx="200" cy="122" r="5" className="bow-fill" />
      </g>

      {/* Name im Giebel */}
      <text x="200" y="284" textAnchor="middle" className="name-text">
        {config.recipientName}
      </text>

      {/* Anhänger */}
      <path d="M346 308 q14 10 18 26" className="ink thin" />
      <g transform="rotate(28 372 352)">
        <path d="M352 334 h40 l10 12 v20 h-50 Z" className="paper" />
        <circle cx="360" cy="342" r="2.6" className="ink thin" />
        <text x="378" y="361" textAnchor="middle" className="hand-text small">für dich ♥</text>
      </g>

      {/* Fensterrahmen */}
      <WindowFrame world="home" i={0} />
      <WindowFrame
        world="home"
        i={1}
        deco={
          <g>
            <path d="M135 308 c-10 -12 -22 -4 -12 4 c-8 -10 2 -20 12 -10 c10 -10 20 0 12 10 c10 -8 -2 -16 -12 -4" className="ink thin" />
            <circle cx="135" cy="306" r="3" className="bulb" style={{ fill: 'var(--accent)' }} />
          </g>
        }
      />
      <WindowFrame
        world="home"
        i={2}
        deco={
          <g>
            <path d="M218 312 h94 v-6 h-94 Z" className="paper" />
            <ellipse cx="265" cy="311" rx="14" ry="6" className="paper" />
          </g>
        }
      />
      <WindowFrame world="home" i={3} />
      <WindowFrame world="home" i={4} />
      <WindowFrame
        world="home"
        i={5}
        deco={
          <g>
            <path d="M106 628 v-10 h12 v10 M150 628 v-10 h12 v10" className="ink thin" />
            <circle cx="112" cy="612" r="5" className="flower" />
            <circle cx="156" cy="612" r="5" className="flower" />
          </g>
        }
      />
      <WindowFrame world="home" i={6} />

      {/* Haustür-Bogen, Kranz, Laternen */}
      <path d="M170 648 V560 a30 30 0 0 1 60 0 V648" className="paper" />
      <circle cx="200" cy="527" r="12" className="wreath" />
      <circle cx="200" cy="527" r="5" className="sky" />
      <path d="M196 538 l-4 8 M204 538 l4 8" className="ink thin" style={{ stroke: 'var(--accent)' }} />
      <g className="lantern-glow">
        <circle cx="160" cy="560" r="9" />
        <circle cx="240" cy="560" r="9" />
      </g>
      <rect x="155" y="552" width="10" height="14" rx="2" className="paper" />
      <rect x="235" y="552" width="10" height="14" rx="2" className="paper" />

      <Ground y={648} bumps={[[-10, 10], [70, 6], [150, 4], [230, 6], [310, 10]]} />
      <path d="M160 648 h80 l6 10 h-92 Z" className="paper" />

      {/* Schneemann */}
      <g className="snowman">
        <circle cx="356" cy="690" r="20" className="snowball" />
        <circle cx="356" cy="660" r="14" className="snowball" />
        <path d="M344 652 q12 6 24 0" className="ink" style={{ stroke: 'var(--accent)', strokeWidth: 5 }} />
        <circle cx="351" cy="657" r="1.6" className="dot" />
        <circle cx="361" cy="657" r="1.6" className="dot" />
        <path d="M356 661 l9 2 l-9 2 Z" style={{ fill: '#f08a3c' }} />
        <path d="M346 648 h20 v-12 h-20 Z M342 648 h28" className="hat" />
      </g>
      {/* Geschenke vor der Tür */}
      <g>
        <rect x="26" y="676" width="34" height="28" className="gift-a" />
        <path d="M43 676 v28 M26 688 h34" className="ink thin" style={{ stroke: 'var(--paper)', strokeWidth: 4 }} />
        <rect x="62" y="690" width="24" height="16" className="gift-b" />
      </g>
    </svg>
  )
}
