// Pixi-Buch als kleiner Animationsfilm: jede Seite ist eine choreografierte Szene (SVG 300 × 210).
// Alle Abläufe laufen über CSS-Keyframes mit Verzögerungen (siehe index.css, Abschnitt „Film“).

/** Strichmännchen. Füße auf y=0. boy = Maximilian mit Locken, girl = Angelina mit langen Haaren + Kleid */
export function Person({ x = 0, y = 0, girl = false, s = 1, flip = false, walk = 0, arm = '', armL = '', cls = '', delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={`person ${walk ? 'p-walk' : ''} ${cls}`} style={{ '--walk-n': walk * 2, '--d': `${delay}s` }}>
        <path d="M0 -18 L-6 0" className="st-line leg-a" />
        <path d="M0 -18 L6 0" className="st-line leg-b" />
        {girl ? <path d="M0 -42 L-11 -14 H11 Z" className="st-dress" /> : <path d="M0 -42 V-18" className="st-line" />}
        <path d="M0 -38 L-10 -24" className={`st-line arm-a ${armL}`} />
        <path d="M0 -38 L10 -24" className={`st-line arm-b ${arm}`} />
        <circle cx="0" cy="-50" r="8" className="st-head" />
        {girl ? (
          <path d="M-8 -50 Q-9 -61 0 -60.5 Q9 -61 8 -50 Q12 -44 13 -35 M-8 -50 Q-11 -44 -13 -36 M-2 -60 q-4 4 -6 8" className="st-line" />
        ) : (
          <path
            d="M-8 -52 a2.6 2.6 0 1 1 3 -4 a2.6 2.6 0 1 1 4 -2.5 a2.6 2.6 0 1 1 4.5 0 a2.6 2.6 0 1 1 3.5 3 a2.6 2.6 0 1 1 1.4 4.2"
            className="st-line curls"
          />
        )}
        <circle cx="-3" cy="-51" r="0.95" className="st-dot" />
        <circle cx="3" cy="-51" r="0.95" className="st-dot" />
        <path d="M-3 -47 q3 2.6 6 0" className="st-line thin mouth-happy" />
        <path d="M-3 -45.5 q3 -2.6 6 0" className="st-line thin mouth-sad" />
        <path d="M-5.5 -54.5 l3 -1.2 M5.5 -54.5 l-3 -1.2" className="st-line thin brows-sad" />
        {girl && <circle cx="-5.5" cy="-47.5" r="1.6" className="st-blush" />}
        {girl && <circle cx="5.5" cy="-47.5" r="1.6" className="st-blush" />}
      </g>
    </g>
  )
}

const Heart = ({ x, y, s = 1, cls = '' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 6 c-9 -8 -12 -14 -6 -17 c3 -1.5 5 0 6 3 c1 -3 3 -4.5 6 -3 c6 3 3 9 -6 17 Z" className={`st-heart ${cls}`} />
  </g>
)

const Snow = ({ n = 14 }) => (
  <g className="st-snow">
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={(i * 53) % 300} cy={-10 - ((i * 37) % 60)} r={1.4 + (i % 3) * 0.6} style={{ animationDelay: `${(i * 0.37) % 4}s`, animationDuration: `${4 + (i % 4)}s` }} />
    ))}
  </g>
)

const Stamp = () => (
  <g className="st-stamp">
    <g transform="translate(66 28) rotate(-10)">
      <rect x="-48" y="-14" width="96" height="28" rx="5" className="st-stamp-box" />
      <text x="0" y="6" textAnchor="middle" className="st-stamp-text">dieses Jahr nicht</text>
    </g>
  </g>
)

const Ground = ({ w = 300 }) => <path d={`M-40 186 Q80 180 150 186 T${w + 40} 185`} className="st-line" />

const FloatHearts = ({ x, y, delay = 0 }) =>
  [0, 1, 2, 3].map((i) => (
    <g key={i} className="st-rise" style={{ '--d': `${delay + i * 0.55}s` }}>
      <Heart x={x + (i % 2 ? 10 : -10)} y={y} s={0.45} />
    </g>
  ))

export const SCENES = [
  {
    caption: '',
    render: () => (
      <g className="title-card">
        <text x="150" y="78" textAnchor="middle" className="tc-small">eine kleine Geschichte</text>
        <text x="150" y="118" textAnchor="middle" className="tc-names">Maximilian & Angelina</text>
        <path d="M110 136 q40 14 80 0" className="st-line thin tc-line" />
        <text x="150" y="168" textAnchor="middle" className="tc-small tc-late">Dezember 2026</text>
        <g className="st-pop" style={{ '--d': '2.4s' }}>
          <path d="M150 196 c-7 -7 -12 -1 0 8 c12 -9 7 -15 0 -8" className="st-heart" />
        </g>
        <Snow n={16} />
      </g>
    ),
  },
  {
    caption: 'Dieses Jahr kein Weihnachtsmarkt zu zweit …',
    render: () => (
      <g className="goes-sad cam cam-pan">
        <Snow />
        <Ground w={360} />
        <g transform="translate(40 0)">
          <path d="M196 186 V112 M286 186 V112" className="st-line" />
          <path d="M188 114 H294 L286 92 H196 Z" className="st-fill" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${198 + i * 18} 92 h9 l2 22 h-11 Z`} className="st-awning" />
          ))}
          <path d="M200 150 h82 v8 h-82 Z" className="st-fill" />
          <path d="M212 150 l6 -12 l6 12 M238 150 l5 -10 l5 10" className="st-line thin" />
          <g className="st-gift-fly">
            <rect x="262" y="138" width="12" height="12" className="st-gift" />
            <path d="M268 138 v12 M262 144 h12" className="st-line thin" />
          </g>
          {[206, 226, 246, 266].map((x, i) => (
            <circle key={x} cx={x} cy="118" r="2.6" className="st-bulb" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </g>
        <g className="st-walk-in">
          <Person x={0} y={186} s={1.4} walk={3.4} />
          <g className="st-bag-swing">
            <path d="M12 154 h11 v11 h-11 Z M15 154 q2.5 -5 5 0" className="st-bag" />
          </g>
          <Person x={36} y={186} s={1.4} girl walk={3.4} cls="st-hop" delay={4.2} />
        </g>
        <Stamp />
      </g>
    ),
  },
  {
    caption: '… kein Plätzchenbacken, kein Baumschmücken …',
    render: () => (
      <g className="goes-sad cam cam-tilt">
        <Ground />
        <g transform="translate(150 168) scale(1.25)">
          <path d="M0 -92 L-22 -58 H-12 L-32 -26 H-18 L-40 6 H40 L18 -26 H32 L12 -58 H22 Z" className="st-fill" />
          <rect x="-5" y="6" width="10" height="10" className="st-fill" />
          {[[-12, -50], [10, -40], [-20, -14], [16, -8], [0, -24], [-6, -70], [24, -16], [-26, -2]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3.2" className="st-bauble" style={{ '--d': `${2.1 + i * 0.18}s` }} />
          ))}
          <path d="M-14 -56 Q0 -50 14 -58 M-24 -24 Q0 -14 26 -26 M-34 0 Q0 12 36 -2" className="st-garland" />
        </g>
        <g className="st-star-fly">
          <path d="M0 -12 l4 9 h10 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 h10 Z" className="st-star" />
        </g>
        <Person x={92} y={186} s={1.5} arm="arm-place" />
        <Person x={210} y={186} s={1.5} girl flip arm="arm-clap" armL="arm-clap2" />
        <FloatHearts x={210} y={88} delay={3.6} />
        <Stamp />
      </g>
    ),
  },
  {
    caption: '… und kein Schlittschuhfahren zusammen.',
    render: () => (
      <g className="goes-sad cam cam-drift">
        <circle cx="262" cy="34" r="12" className="st-fill" />
        <g className="st-trees">
          {[[30, 150, 1], [70, 150, 0.8], [232, 150, 0.9], [272, 150, 1.1]].map(([x, y, k], i) => (
            <path key={i} transform={`translate(${x} ${y}) scale(${k})`} d="M0 -50 L-14 -28 H-7 L-20 -6 H-9 L-24 14 H24 L9 -6 H20 L7 -28 H14 Z" className="st-fill" />
          ))}
        </g>
        <ellipse cx="150" cy="172" rx="132" ry="27" className="st-ice" />
        <path id="skate-loop" d="M46 170 A104 16 0 1 0 254 170 A104 16 0 1 0 46 170" fill="none" />
        <g>
          <g transform="translate(-13 4)">
            <Person s={1.2} arm="arm-reach" />
          </g>
          <g transform="translate(13 4)">
            <Person s={1.2} girl flip arm="arm-reach" />
          </g>
          <animateMotion dur="5.5s" repeatCount="indefinite">
            <mpath href="#skate-loop" />
          </animateMotion>
        </g>
        <Snow n={18} />
        <Stamp />
      </g>
    ),
  },
  {
    caption: 'Einen echten Kalender wollte ich dir schicken – aber mein letztes Paket ist nie bei dir angekommen.',
    render: () => (
      <g className="goes-sad cam cam-zoom">
        <Ground />
        <g transform="translate(40 186)">
          <path d="M0 0 V-46 M-14 -46 h28 v-20 a14 10 0 0 0 -28 0 Z" className="st-fill" />
          <path d="M14 -60 v-10 h8 v5 h-8" className="st-line thin" />
        </g>
        <g className="st-parcel">
          <path d="M0 -26 L30 -36 L56 -24 L26 -14 Z M0 -26 V6 L26 16 V-14 M26 16 L56 4 V-24" className="st-fill" />
          <path d="M13 -31 L41 -19 V12" className="st-line thin" />
          <text x="12" y="0" className="st-small" transform="rotate(14 12 0)">für A.</text>
        </g>
        {[[200, 70], [222, 54], [246, 74]].map(([x, y], i) => (
          <text key={i} x={x} y={y} className="st-label st-q" style={{ '--d': `${2 + i * 0.3}s` }}>?</text>
        ))}
        <path d="M150 50 L280 170 M280 50 L150 170" className="st-cross" />
        <Person x={84} y={186} s={1.4} arm="arm-reach" />
      </g>
    ),
  },
  {
    caption: 'Also bekommst du ihn so. Und am 25. steh ich vor deiner Tür ✈',
    photoLeft: true,
    render: () => (
      <g className="cam cam-follow">
        <text x="30" y="120" textAnchor="middle" className="st-label">DE</text>
        <path d="M20 186 H60" className="st-line" />
        {[90, 140, 190, 240, 290].map((x) => (
          <path key={x} d={`M${x} 190 q6 -5 12 0 q6 5 12 0`} className="st-line thin st-wave" />
        ))}
        <text x="420" y="96" textAnchor="middle" className="st-label">USA · 25.12.</text>
        <path d="M330 186 H470" className="st-line" />
        <path id="flight" d="M36 150 Q200 -10 380 176" className="st-line dashed" />
        <g>
          <g transform="scale(1.3)">
            <path d="M-16 -3 H10 Q17 -3 19 0 Q17 3 10 3 H-16 Z" className="st-plane" />
            <path d="M-13 -3 l-5 -8 h5 l7 8 M-1 1 l-7 10 h5 l11 -10" className="st-plane" />
          </g>
          <animateMotion dur="3.4s" begin="0.3s" fill="freeze" rotate="auto">
            <mpath href="#flight" />
          </animateMotion>
        </g>
        <Person x={430} y={186} s={1.4} girl flip arm="arm-wave" />
        <g className="st-run-in">
          <Person x={382} y={186} s={1.4} walk={1.2} delay={4.6} />
        </g>
        <g className="st-pop" style={{ '--d': '5.2s' }}>
          <Heart x={418} y={110} s={1.9} />
        </g>
        <FloatHearts x={418} y={96} delay={5.5} />
      </g>
    ),
  },
]
