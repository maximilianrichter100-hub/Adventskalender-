import { forwardRef } from 'react'
import { Camera, Coffee, Film, Gift, Heart, Lock, Puzzle, Ticket } from 'lucide-react'

export const TYPE_ICON = { 'video-scratch': Coffee, vlog: Film, quiz: Puzzle, ticket: Ticket, memory: Camera, comingsoon: Gift }
import { VIEW_H, VIEW_W } from './slots'

/**
 * Ein Türchen als HTML-Overlay über der Zeichnung.
 * state: locked | available | opened   – opening: läuft gerade auf
 */
const Door = forwardRef(function Door({ day, door, index = 0, slot, state, opening, wobble, highlight, onClick }, ref) {
  const Icon = TYPE_ICON[door?.type] || Heart
  const thumb = door?.thumb
  const style = {
    left: `${(slot.x / VIEW_W) * 100}%`,
    top: `${(slot.y / VIEW_H) * 100}%`,
    width: `${(slot.w / VIEW_W) * 100}%`,
    height: `${(slot.h / VIEW_H) * 100}%`,
    '--i': index,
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
        {thumb && state === 'opened' ? <img src={thumb} alt="" className="inside-img" loading="lazy" onError={(e) => (e.currentTarget.style.display = 'none')} /> : null}
        {state === 'opened' && !opening ? <Icon className="inside-icon" strokeWidth={2.4} /> : <Heart className="inside-icon" fill="currentColor" />}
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
