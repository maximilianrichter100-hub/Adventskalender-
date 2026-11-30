import { useState } from 'react'
import { VIEW_H, VIEW_W } from './slots'
import { HIDDEN_HEARTS, HOTSPOTS } from './surprises'

const pct = (x, y, w = 0, h = 0) => ({
  left: `${(x / VIEW_W) * 100}%`,
  top: `${(y / VIEW_H) * 100}%`,
  width: w ? `${(w / VIEW_W) * 100}%` : undefined,
  height: h ? `${(h / VIEW_H) * 100}%` : undefined,
})

/** Kleine Explosion aus Herzen oder Sternen an einer Stelle */
function Burst({ kind }) {
  return (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2
        return (
          <span key={i} className="burst-bit" style={{ '--dx': `${Math.cos(a) * 46}px`, '--dy': `${Math.sin(a) * 46 - 10}px`, animationDelay: `${(i % 3) * 0.04}s` }}>
            {kind === 'hearts' ? '♥' : '✦'}
          </span>
        )
      })}
    </span>
  )
}

export function Hotspots({ world, onMessage, isDragging }) {
  const [active, setActive] = useState({})
  return (HOTSPOTS[world] || []).map((h, i) => (
    <button
      key={i}
      type="button"
      className="hotspot"
      style={pct(h.x, h.y, h.w, h.h)}
      aria-label="Überraschung"
      onClick={() => {
        if (isDragging()) return
        setActive((a) => ({ ...a, [i]: Date.now() }))
        onMessage(h.text)
      }}
    >
      {active[i] ? <Burst key={active[i]} kind={h.fx} /> : null}
    </button>
  ))
}

export function HiddenHearts({ world, found, onFind, isDragging }) {
  const [popping, setPopping] = useState(null)
  return HIDDEN_HEARTS.filter((h) => h.world === world && (!found.includes(h.id) || popping === h.id)).map((h) => (
    <button
      key={h.id}
      type="button"
      className={`hidden-heart ${popping === h.id ? 'is-found' : ''}`}
      style={{ ...pct(h.x, h.y), animationDelay: `${(h.x % 7) * 0.6}s` }}
      aria-label="Verstecktes Herz"
      onClick={() => {
        if (isDragging() || popping) return
        setPopping(h.id)
        onFind(h.id)
        setTimeout(() => setPopping(null), 700)
      }}
    >
      <svg viewBox="0 0 24 22" width="100%" height="100%">
        <path d="M12 20 C4 14 1 10 2.5 6 C4 2 9 1.5 12 6 C15 1.5 20 2 21.5 6 C23 10 20 14 12 20 Z" />
      </svg>
      {popping === h.id && <Burst kind="hearts" />}
    </button>
  ))
}
