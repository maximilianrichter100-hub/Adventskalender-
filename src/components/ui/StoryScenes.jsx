// Pixi-Buch-Szenen mit uns zwei als Strichmännchen (SVG 300 × 210, Füße auf y=0 der Figur)

export function Person({ x, y, girl = false, walk = false, armUp = false, wave = false, flip = false, s = 1, bag = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={walk ? 'p-walk' : ''}>
      {/* Beine */}
      <path d="M0 -18 L-6 0" className="st-line leg-a" />
      <path d="M0 -18 L6 0" className="st-line leg-b" />
      {/* Körper */}
      {girl ? <path d="M0 -42 L-10 -15 H10 Z" className="st-dress" /> : <path d="M0 -42 V-18" className="st-line" />}
      {/* Arme */}
      <path d="M0 -38 L-10 -24" className={`st-line arm-a ${wave ? 'arm-wave' : ''}`} />
      <path d="M0 -38 L10 -24" className={`st-line arm-b ${armUp ? 'arm-up' : ''}`} />
      {bag && <path d="M8 -26 h10 v10 h-10 Z M11 -26 q2 -5 4 0" className="st-bag" />}
      {/* Kopf */}
      <circle cx="0" cy="-50" r="8" className="st-head" />
      {girl ? (
        <path d="M-8 -50 Q-9 -61 0 -60 Q9 -61 8 -50 Q12 -44 13 -36 M-8 -50 Q-11 -44 -12 -37" className="st-line" />
      ) : (
        <path d="M-6 -56 q3 -5 6 -2 q3 -4 6 1" className="st-line" />
      )}
      <circle cx="-3" cy="-51" r="0.9" className="st-dot" />
      <circle cx="3" cy="-51" r="0.9" className="st-dot" />
      <path d="M-3 -47 q3 2.5 6 0" className="st-line thin" />
    </g>
  )
}

const Ground = () => <path d="M10 186 Q80 180 150 186 T290 185" className="st-line" />
const Snow = () => (
  <g className="st-snow">
    {[[30, 20], [80, 40], [140, 15], [200, 35], [260, 22], [110, 70], [240, 75], [50, 90]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="1.8" style={{ animationDelay: `${i * 0.4}s` }} />
    ))}
  </g>
)

function Tree({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -92 L-22 -58 H-12 L-32 -26 H-18 L-40 6 H40 L18 -26 H32 L12 -58 H22 Z" className="st-fill" />
      <rect x="-5" y="6" width="10" height="10" className="st-fill" />
      {[[-12, -50], [10, -40], [-20, -14], [16, -8], [0, -24], [-6, -70]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3" className="st-bulb" style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
    </g>
  )
}

export const SCENES = [
  {
    caption: 'You & me',
    render: () => (
      <>
        <Snow />
        <Ground />
        <g className="st-enter-left">
          <Person x={122} y={186} s={1.5} />
        </g>
        <g className="st-enter-right">
          <Person x={178} y={186} s={1.5} girl flip />
        </g>
        <path d="M150 132 c-8 -9 -18 -2 0 12 c18 -14 8 -21 0 -12" className="st-heart st-float" />
      </>
    ),
  },
  {
    caption: 'Christmas shopping',
    render: () => (
      <>
        <Snow />
        <Ground />
        {/* Marktstand */}
        <path d="M196 186 V110 M286 186 V110" className="st-line" />
        <path d="M188 112 H294 L286 92 H196 Z" className="st-fill" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${198 + i * 18} 92 h9 l2 20 h-11 Z`} className="st-awning" />
        ))}
        <path d="M200 150 h82 v8 h-82 Z" className="st-fill" />
        <path d="M212 150 l6 -12 l6 12 M238 150 l5 -10 l5 10 M262 150 h10 v-10 h-10 Z" className="st-line thin" />
        <g className="st-walk-in">
          <Person x={0} y={186} s={1.35} walk bag />
          <Person x={34} y={186} s={1.35} girl walk bag />
        </g>
      </>
    ),
  },
  {
    caption: 'Decorating the tree',
    render: () => (
      <>
        <Ground />
        <Tree x={150} y={168} s={1.2} />
        <path d="M150 50 l5 11 h12 l-10 8 l4 12 l-11 -7 l-11 7 l4 -12 l-10 -8 h12 Z" className="st-star st-pop" />
        <Person x={96} y={186} s={1.45} armUp />
        <Person x={206} y={186} s={1.45} girl flip armUp />
        <circle cx="190" cy="118" r="5" className="st-heart st-swing" />
      </>
    ),
  },
  {
    caption: 'Skating in New York',
    render: () => (
      <>
        <g className="st-skyline">
          <path d="M20 150 V70 H30 V50 H34 V30 H38 V50 H42 V70 H52 V150" />
          <path d="M240 150 V80 Q240 64 252 54 Q264 64 264 80 V150" />
          <path d="M70 150 V100 H96 V150 M200 150 V96 H226 V150" />
        </g>
        <ellipse cx="150" cy="172" rx="128" ry="26" className="st-fill" />
        <path id="skate-loop" d="M50 170 A100 16 0 1 0 250 170 A100 16 0 1 0 50 170" fill="none" />
        <g>
          <g transform="translate(-14 4)">
            <Person x={0} y={0} s={1.15} />
          </g>
          <g transform="translate(14 4)">
            <Person x={0} y={0} s={1.15} girl />
          </g>
          <animateMotion dur="6s" repeatCount="indefinite">
            <mpath href="#skate-loop" />
          </animateMotion>
        </g>
        <Snow />
      </>
    ),
  },
  {
    caption: 'Coming to you ✈',
    render: () => (
      <>
        <text x="26" y="132" textAnchor="middle" className="st-label">DE</text>
        <text x="276" y="96" textAnchor="middle" className="st-label">USA</text>
        <path id="flight" d="M34 150 Q150 10 258 140" className="st-line dashed" />
        <g>
          <path d="M-14 -3 H10 Q16 -3 18 0 Q16 3 10 3 H-14 Z M-12 -3 l-4 -7 h4 l6 7 M0 1 l-6 9 h4 l10 -9" className="st-plane" />
          <animateMotion dur="3.2s" fill="freeze" rotate="auto">
            <mpath href="#flight" />
          </animateMotion>
        </g>
        <Ground />
        <g className="st-hug">
          <Person x={244} y={186} s={1.3} />
          <Person x={262} y={186} s={1.3} girl flip />
        </g>
        <path d="M253 112 c-8 -9 -18 -2 0 12 c18 -14 8 -21 0 -12" className="st-heart st-late-pop" />
      </>
    ),
  },
]
