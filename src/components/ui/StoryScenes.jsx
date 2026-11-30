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
        <path d="M-3 -47 q3 2.6 6 0" className="st-line thin" />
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

const Ground = ({ w = 300 }) => <path d={`M-40 186 Q80 180 150 186 T${w + 40} 185`} className="st-line" />

const FloatHearts = ({ x, y, delay = 0 }) =>
  [0, 1, 2, 3].map((i) => (
    <g key={i} className="st-rise" style={{ '--d': `${delay + i * 0.55}s` }}>
      <Heart x={x + (i % 2 ? 10 : -10)} y={y} s={0.45} />
    </g>
  ))

export const SCENES = [
  {
    caption: 'You & me',
    render: () => (
      <g className="cam cam-zoom">
        <Snow />
        <Ground />
        <g className="st-walk-l">
          <Person x={126} y={186} s={1.55} walk={2.2} arm="arm-reach" delay={2.3} />
        </g>
        <g className="st-walk-r">
          <Person x={174} y={186} s={1.55} girl flip walk={2.2} arm="arm-reach" delay={2.3} />
        </g>
        <g className="st-pop" style={{ '--d': '2.7s' }}>
          <Heart x={150} y={112} s={1.6} />
        </g>
        <FloatHearts x={150} y={100} delay={3.2} />
      </g>
    ),
  },
  {
    caption: 'Christmas shopping',
    render: () => (
      <g className="cam cam-pan">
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
      </g>
    ),
  },
  {
    caption: 'Decorating the tree',
    render: () => (
      <g className="cam cam-tilt">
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
      </g>
    ),
  },
  {
    caption: 'Skating in New York',
    render: () => (
      <g className="cam cam-drift">
        <circle cx="262" cy="34" r="12" className="st-fill" />
        <g className="st-skyline">
          <path d="M14 150 V70 H24 V50 H28 V28 H32 V50 H36 V70 H46 V150" />
          <path d="M236 150 V82 Q236 64 248 54 Q260 64 260 82 V150" />
          <path d="M62 150 V100 H90 V150 M196 150 V96 H224 V150 M104 150 V118 H128 V150" />
          {[[20, 80], [38, 96], [70, 110], [80, 126], [204, 104], [214, 124], [244, 96], [252, 112]].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="5" height="6" className="st-win" style={{ animationDelay: `${i * 0.45}s` }} />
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
      </g>
    ),
  },
  {
    caption: 'Coming to you',
    render: () => (
      <g className="cam cam-follow">
        <text x="30" y="120" textAnchor="middle" className="st-label">DE</text>
        <path d="M20 186 H60" className="st-line" />
        {[90, 140, 190, 240, 290].map((x) => (
          <path key={x} d={`M${x} 190 q6 -5 12 0 q6 5 12 0`} className="st-line thin st-wave" />
        ))}
        <text x="420" y="96" textAnchor="middle" className="st-label">USA</text>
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
