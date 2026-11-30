import { config } from '../../../config'
import { Glitter, Ground, Hearts, Pine, ShootingStar, Smoke, SnowCap, Stars, StringLights, WindowFrame } from './shared'

const FlowerBox = ({ x, y, w }) => (
  <g>
    <rect x={x} y={y} width={w} height="9" rx="2" className="flowerbox" />
    {Array.from({ length: Math.floor(w / 11) }, (_, i) => (
      <circle key={i} cx={x + 6 + i * 11} cy={y - 2} r="4" className={i % 2 ? 'flower' : 'flower-alt'} />
    ))}
  </g>
)

// Welt 1: Angelinas Haus – im Stil des gezeichneten Adventshauses
export default function HomeScene() {
  return (
    <svg viewBox="0 0 400 760" className="scene-svg" aria-hidden="true">
      <rect x="-20" y="-20" width="440" height="800" className="sky" />
      <Stars items={[[40, 60], [96, 120, 2], [330, 50], [370, 140, 2], [28, 260, 2], [368, 300, 2.5], [150, 40, 2]]} />
      <g transform="translate(330 70)">
        <ShootingStar />
      </g>
      {/* Mond */}
      <path d="M70 70 a26 26 0 1 0 30 34 a20 20 0 1 1 -30 -34 Z" className="moon" />

      {/* Hügel im Hintergrund */}
      <path d="M-10 600 Q60 545 140 590 Q210 548 290 592 Q350 555 410 585 V660 H-10 Z" className="hill" />
      <Pine x={30} y={600} s={0.8} />
      <Pine x={372} y={598} s={0.9} />

      {/* Schornstein mit Rauch & Herzchen */}
      <rect x="268" y="168" width="30" height="62" className="paper roof-pink" />
      <SnowCap x={264} y={170} w={38} />
      <Smoke x={283} y={158} />
      <Hearts x={283} y={150} />

      {/* Hauskörper + Giebel */}
      <path d="M70 302 L330 302 L331 648 L69 648 Z" className="paper" />
      <path d="M52 308 L200 126 L348 308 Z" className="paper" />
      <path d="M78 296 L200 146 L322 296 Z" className="ink thin" />
      {/* rosa Zierkante unter dem Giebel */}
      <path d={`M70 308 ${Array.from({ length: 13 }, (_, i) => `q10 12 20 0`).join(' ')}`} className="scallop" />
      {/* Schnee auf dem Dach */}
      <path d="M50 309 L200 124 L350 309" className="roof-pink-line" />
      <path d="M50 309 L200 124 L350 309" className="roof-snow" />
      <path d="M50 309 L200 124 L350 309" className="ink" />
      <StringLights points={[[58, 318], [200, 140], [342, 318]]} count={12} r={3.6} />

      {/* Schleife oben */}
      <g className="bow">
        <path d="M200 124 c-34 -30 -52 -8 -36 2 c10 6 26 2 36 -2 c34 -30 52 -8 36 2 c-10 6 -26 2 -36 -2 Z" className="bow-fill" />
        <path d="M200 124 c-6 14 -14 30 -20 44 M200 124 c6 14 12 30 18 44" className="ink" />
        <circle cx="200" cy="122" r="5" className="bow-fill" />
      </g>

      {/* Name im Giebel */}
      <text x="200" y="286" textAnchor="middle" className="name-text">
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
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <WindowFrame key={i} world="home" i={i} />
      ))}
      <FlowerBox x={80} y={406} w={68} />
      <FlowerBox x={252} y={406} w={68} />
      <FlowerBox x={166} y={514} w={68} />
      <path d="M200 320 c-8 -10 -18 -2 -8 2 M200 320 c8 -10 18 -2 8 2" className="ink thin" style={{ stroke: 'var(--accent)' }} />

      {/* Haustür-Bogen, Kranz, Laternen */}
      <path d="M170 648 V560 a30 30 0 0 1 60 0 V648" className="paper" />
      <path d="M200 538 c-14 -12 -26 0 0 18 c26 -18 14 -30 0 -18" className="wreath-heart" />
      <g className="lantern-glow">
        <circle cx="160" cy="566" r="10" />
        <circle cx="240" cy="566" r="10" />
      </g>
      <rect x="155" y="558" width="10" height="14" rx="2" className="paper" />
      <rect x="235" y="558" width="10" height="14" rx="2" className="paper" />

      <Ground y={648} bumps={[[-10, 10], [70, 6], [150, 4], [230, 6], [310, 10]]} />
      <path d="M160 648 h80 l6 10 h-92 Z" className="paper" />
      <path d="M186 660 q-10 30 -26 60 M214 660 q10 30 30 60" className="ink thin faint" />


      {/* Adresse: Briefkasten 700 & Straßenschild Hunt Lane */}
      <g>
        <path d="M118 724 V684" className="ink" />
        <path d="M100 684 h36 v-16 a18 10 0 0 0 -36 0 Z" className="paper" />
        <path d="M136 668 v-12 h8 v6 h-8" className="flag-red" />
        <text x="118" y="681" textAnchor="middle" className="hand-text addr-num">700</text>
      </g>
      <g>
        <path d="M314 730 V650" className="ink" />
        <rect x="274" y="636" width="80" height="20" rx="3" className="street-sign" />
        <text x="314" y="651" textAnchor="middle" className="hand-text street-text">Hunt Lane</text>
        <circle cx="314" cy="634" r="3" className="dot" />
      </g>
      {/* Schneemann */}
      <g className="snowman" transform="translate(16 0)">
        <circle cx="356" cy="690" r="20" className="snowball" />
        <circle cx="356" cy="660" r="14" className="snowball" />
        <path d="M344 652 q12 6 24 0" className="ink" style={{ stroke: 'var(--accent)', strokeWidth: 5 }} />
        <circle cx="351" cy="657" r="1.6" className="dot" />
        <circle cx="361" cy="657" r="1.6" className="dot" />
        <path d="M356 661 l9 2 l-9 2 Z" style={{ fill: '#f08a3c' }} />
        <path d="M346 648 h20 v-12 h-20 Z M342 648 h28" className="hat" />
        <path d="M336 680 l-14 -12 M376 680 l12 -14" className="ink thin" />
      </g>

      <Glitter
        items={[
          [120, 230, 7], [282, 232, 6, 'white'], [200, 300, 5], [62, 330, 6, 'white'], [338, 330, 6],
          [150, 140, 5, 'white'], [250, 112, 6], [96, 470, 5, 'white'], [306, 474, 5, 'white'],
          [24, 640, 6], [380, 640, 6, 'white'], [210, 700, 6], [110, 690, 5, 'white'], [300, 610, 5],
          [60, 190, 5], [350, 210, 7, 'white'],
        ]}
      />
    </svg>
  )
}
