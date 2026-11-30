import { config } from '../../../config'
import { Stars, WindowFrame } from './shared'

// Welt 1: Angelinas Haus – schlicht wie die gezeichnete Vorlage:
// cremefarbenes Haus, blaue Tusche, Schleife oben, Name im Giebel, Anhänger mit Adresse.
export default function HomeScene() {
  const [num, ...street] = config.address.split(' ')
  return (
    <svg viewBox="0 0 400 760" className="scene-svg" aria-hidden="true">
      <defs>
        <filter id="sketch" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
        </filter>
      </defs>
      <rect x="-400" y="-40" width="1200" height="840" className="sky" />
      <Stars items={[[44, 70, 2.5], [352, 60, 2], [70, 200, 2], [340, 230, 2.5], [30, 420, 2], [372, 460, 2]]} />

      <g filter="url(#sketch)">
        {/* Hauskörper + Giebel */}
        <path d="M70 302 L330 302 L331 648 L69 648 Z" className="house" />
        <path d="M56 306 L200 132 L344 306 Z" className="house" />
        <path d="M60 302 H340" className="ink" />

        {/* Schleife oben – nur Tusche */}
        <path d="M200 132 c-30 -28 -56 -22 -48 -6 c6 10 30 8 48 6 c30 -28 56 -22 48 -6 c-6 10 -30 8 -48 6 Z" className="house" />
        <path d="M200 132 c-4 16 -10 34 -18 50 M200 132 c4 16 8 34 14 48" className="ink" />
        <ellipse cx="200" cy="131" rx="6" ry="5" className="house" />

        {/* Name im Giebel */}
        <text x="200" y="284" textAnchor="middle" className="name-text">
          {config.recipientName}
        </text>

        {/* Anhänger mit Adresse */}
        <path d="M286 236 q20 -6 34 8" className="ink thin" />
        <g transform="rotate(30 344 262)">
          <path d="M318 242 h44 l12 14 v24 h-56 Z" className="house" />
          <circle cx="327" cy="252" r="3" className="ink thin" />
          <text x="348" y="266" textAnchor="middle" className="hand-text tag-text">{num}</text>
          <text x="348" y="278" textAnchor="middle" className="hand-text tag-text">{street.join(' ')}</text>
        </g>

        {/* Fensterrahmen */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11].map((i) => (
          <WindowFrame key={i} world="home" i={i} />
        ))}
        {/* Blume über dem ersten Bogenfenster (wie in der Vorlage) */}
        <path d="M115 306 c-12 -10 -20 0 -8 4 c-10 -8 -2 -18 8 -10 c10 -8 18 2 8 10 c12 -4 4 -14 -8 -4" className="ink thin" />
        <circle cx="115" cy="304" r="3" className="house" />
        {/* Säulen + Gesims am mittleren Fenster */}
        <path d="M162 314 h76 v-7 h-76 Z" className="house" />
        <path d="M166 322 v62 M234 322 v62" className="ink thin" />
        {/* Blumentöpfe auf der Fensterbank */}
        <path d="M94 620 h12 l-2 9 h-8 Z M124 620 h12 l-2 9 h-8 Z" className="house" />
        <path d="M100 620 v-8 M130 620 v-8" className="ink thin" />
        <circle cx="100" cy="609" r="4" className="house" />
        <circle cx="130" cy="609" r="4" className="house" />
        {/* Raute im Fenster rechts unten */}
        <path d="M285 604 l6 -6 l6 6 l-6 6 Z" className="ink thin" />
        {/* Kranz in der Mitte */}
        <circle cx="200" cy="510" r="16" className="ink" />
        <circle cx="200" cy="510" r="9" className="ink thin" />
        <path d="M194 524 l-5 10 M206 524 l5 10" className="ink thin" />

        {/* Haustür-Rahmen */}
        <path d="M170 648 V578 a30 30 0 0 1 60 0 V648" className="house" />
        <path d="M160 648 h80 l5 8 h-90 Z" className="house" />

        {/* Boden */}
        <path d="M-400 648 Q-200 640 -10 648 Q60 640 120 648 T260 648 T410 646 T800 648" className="ink" />
        <path d="M30 680 q8 -6 16 0 M300 700 q8 -6 16 0 M140 720 q8 -6 16 0 M240 676 q6 -4 12 0" className="ink thin faint" />
      </g>
    </svg>
  )
}
