/** Santa mit Rentieren fliegt regelmäßig über den Himmel. Antippen = kleiner Gruß. */
export default function Santa({ onTap }) {
  return (
    <div className="santa-track" aria-hidden="false">
      <button type="button" className="santa" onClick={onTap} aria-label="Santa">
        <svg viewBox="0 0 230 80" width="100%" height="100%">
          {/* Glitzerspur */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={-6 - i * 14} cy={52 + Math.sin(i) * 4} r={2.4 - i * 0.35} className="santa-trail" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
          {/* Zügel */}
          <path d="M70 46 Q110 30 150 34 Q170 36 196 28" className="ink thin" />
          {/* Rentiere */}
          {[150, 182, 212].map((x, i) => (
            <g key={x} transform={`translate(${x} ${30 - i * 3})`}>
              <g className="reindeer" style={{ animationDelay: `${i * 0.18}s` }}>
              <ellipse cx="0" cy="8" rx="13" ry="7" className="deer-body" />
              <path d="M10 2 q6 -8 10 -6 q2 4 -4 8" className="deer-body" />
              <path d="M16 -4 l-2 -8 m2 8 l4 -7 m-6 0 l-4 -3 m8 3 l3 -4" className="ink thin" />
              <path d="M-8 13 l-4 9 M-3 14 l-2 9 M5 14 l3 9 M10 12 l5 8" className="ink thin" />
              <circle cx="22" cy="1" r={i === 2 ? 3 : 1.6} className={i === 2 ? 'rudolph-nose' : 'dot'} />
              </g>
            </g>
          ))}
          {/* Schlitten */}
          <g className="sleigh">
            <path d="M20 40 h52 q10 0 12 -12 l4 0 q-2 22 -22 24 h-50 q-10 0 -10 -8 Z" className="sleigh-body" />
            <path d="M14 62 h66 q10 0 12 -8" className="ink" />
            <path d="M26 52 v10 M70 52 v10" className="ink thin" />
            {/* Sack */}
            <path d="M22 40 q-6 -22 10 -26 q14 4 10 26 Z" className="sack" />
            <path d="M30 16 l4 -6" className="ink thin" />
            {/* Santa */}
            <circle cx="58" cy="28" r="11" className="santa-coat" />
            <circle cx="60" cy="16" r="7" className="skin" />
            <path d="M54 18 q6 12 12 0" className="beard" />
            <path d="M53 12 q6 -12 16 -4 l4 6" className="santa-hat" />
            <circle cx="74" cy="15" r="3" className="beard" />
            <path d="M66 30 q10 -2 14 10" className="santa-coat" />
          </g>
        </svg>
      </button>
    </div>
  )
}
