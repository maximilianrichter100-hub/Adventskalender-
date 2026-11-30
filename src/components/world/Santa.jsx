/** Reh in Seitenansicht (Kopf nach rechts) */
function Reindeer({ x, y, rudolph = false, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="reindeer" style={{ animationDelay: `${delay}s` }}>
        {/* Beine */}
        <path d="M-9 4 L-15 13 M-5 5 L-7 15 M7 4 L13 12 M10 3 L19 8" className="ink deer-leg" />
        {/* Körper */}
        <ellipse cx="0" cy="0" rx="13" ry="6.5" className="deer-body" />
        <path d="M-13 -2 l-5 -3" className="ink thin" />
        {/* Hals + Kopf */}
        <path d="M8 -3 L13 -14 L18 -12 L13 1 Z" className="deer-body" />
        <ellipse cx="19" cy="-14" rx="6" ry="3.8" transform="rotate(-12 19 -14)" className="deer-body" />
        <path d="M14 -17 l-5 -3 l4 -1 Z" className="deer-body" />
        {/* Geweih */}
        <path d="M15 -17 l-3 -9 M13.5 -22 l-4 -2 M18 -17 l1 -10 M18.5 -23 l4 -3" className="ink thin" />
        <circle cx="20" cy="-15" r="0.9" className="dot" />
        <circle cx="25" cy="-13.5" r={rudolph ? 2.4 : 1.3} className={rudolph ? 'rudolph-nose' : 'dot'} />
      </g>
    </g>
  )
}

/** Santa im Schlitten mit Rentieren fliegt regelmäßig über den Himmel. Antippen = kleiner Gruß. */
export default function Santa({ onTap }) {
  return (
    <div className="santa-track">
      <button type="button" className="santa" onClick={onTap} aria-label="Santa">
        <svg viewBox="-20 -40 260 80" width="100%" height="100%">
          {/* Glitzerspur */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={-4 - i * 12} cy={12 + Math.sin(i) * 3} r={2.4 - i * 0.35} className="santa-trail" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
          {/* Zügel */}
          <path d="M66 -4 Q100 -16 128 -10 M128 -10 Q160 -18 196 -14" className="ink thin" />
          <Reindeer x={140} y={-2} delay={0} />
          <Reindeer x={198} y={-6} rudolph delay={0.2} />
          {/* Schlitten */}
          <g>
            {/* Sack */}
            <path d="M8 -4 Q2 -26 16 -30 Q30 -26 26 -4 Z" className="sack" />
            <path d="M12 -29 l4 -6 l4 6" className="ink thin" />
            {/* Santa */}
            <path d="M30 -4 Q30 -24 42 -24 Q54 -24 54 -4 Z" className="santa-coat" />
            <path d="M30 -12 H54" className="ink thin" style={{ stroke: '#fff', strokeWidth: 3 }} />
            <circle cx="43" cy="-30" r="6.5" className="skin" />
            <path d="M37 -29 Q43 -16 49 -29 Z" className="beard" />
            <path d="M36 -33 Q42 -46 52 -38 L50 -34 Z" className="santa-hat" />
            <circle cx="53" cy="-38" r="2.6" className="beard" />
            <path d="M36 -33 H50" className="ink thin" style={{ stroke: '#fff', strokeWidth: 3 }} />
            {/* Arm mit Zügel */}
            <path d="M50 -16 Q60 -14 66 -6" className="santa-arm" />
            {/* Schlittenkörper */}
            <path d="M0 -6 H58 Q68 -6 70 -18 Q76 -18 76 -12 Q74 6 56 8 H6 Q-2 8 -2 0 Z" className="sleigh-body" />
            <path d="M6 0 H54" className="ink thin" style={{ stroke: '#fff', strokeWidth: 1.6 }} />
            {/* Kufen */}
            <path d="M6 8 V16 M52 8 V16" className="ink thin" />
            <path d="M-6 16 H62 Q72 16 74 8" className="ink" />
          </g>
        </svg>
      </button>
    </div>
  )
}
