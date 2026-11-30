import { forwardRef } from 'react'
import { Check, Heart, Lock } from 'lucide-react'
import { VIEW_H, VIEW_W } from './slots'

/**
 * Ein Türchen als HTML-Overlay über der Zeichnung.
 * state: locked | available | opened   – opening: läuft gerade auf
 */
const Door = forwardRef(function Door({ day, slot, state, opening, wobble, highlight, onClick }, ref) {
  const style = {
    left: `${(slot.x / VIEW_W) * 100}%`,
    top: `${(slot.y / VIEW_H) * 100}%`,
    width: `${(slot.w / VIEW_W) * 100}%`,
    height: `${(slot.h / VIEW_H) * 100}%`,
  }
  const open = state === 'opened' || opening
  const cls = [
    'door',
    `door-${state}`,
    `shape-${slot.shape}`,
    `kind-${slot.kind}`,
    `gift-c${day % 3}`,
    open ? 'is-open' : '',
    wobble ? 'is-wobble' : '',
    highlight ? 'is-highlight' : '',
  ].join(' ')

  return (
    <button ref={ref} type="button" className={cls} style={style} onClick={onClick} aria-label={`Türchen ${day}`}>
      <span className="door-inside">
        {state === 'opened' && !opening ? <Check className="inside-icon" strokeWidth={3} /> : <Heart className="inside-icon" fill="currentColor" />}
      </span>
      {slot.kind === 'gift' ? (
        <>
          <span className="gift-body" />
          <span className="gift-lid" />
        </>
      ) : slot.kind === 'single' ? (
        <span className="shutter single" />
      ) : (
        <>
          <span className="shutter left" />
          <span className="shutter right" />
        </>
      )}
      <span className="door-tag">
        {day}
        {state === 'locked' && <Lock className="tag-icon" strokeWidth={2.8} />}
      </span>
      {highlight && <span className="door-ring" />}
      {state === 'available' && !opening && <span className="door-sparkle">✦</span>}
    </button>
  )
})

export default Door
