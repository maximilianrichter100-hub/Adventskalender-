import { VIEW_H, VIEW_W } from './slots'

// Große Fronttüren über dem Haus – klappen beim Start auf wie bei einem Vogelhaus
const BODY = { x: 69, y: 302, w: 262, h: 346 }

export default function FrontDoors({ open }) {
  const style = {
    left: `${(BODY.x / VIEW_W) * 100}%`,
    top: `${(BODY.y / VIEW_H) * 100}%`,
    width: `${(BODY.w / VIEW_W) * 100}%`,
    height: `${(BODY.h / VIEW_H) * 100}%`,
  }
  return (
    <div className={`front-doors ${open ? 'is-open' : ''}`} style={style} aria-hidden="true">
      {open && <div className="fd-light" />}
      {open &&
        Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2
          return <span key={i} className="fd-spark" style={{ '--dx': `${Math.cos(a) * 140}px`, '--dy': `${Math.sin(a) * 160}px`, animationDelay: `${0.9 + (i % 4) * 0.07}s` }}>{i % 2 ? '✦' : '♥'}</span>
        })}
      <div className="fd fd-left">
        <div className="fd-face fd-front">
          <span className="fd-ribbon-v" />
          <span className="fd-ribbon-h" />
          <span className="fd-text">Für</span>
          <span className="fd-heart">♥</span>
          <span className="fd-knob" />
        </div>
        <div className="fd-face fd-back" />
      </div>
      <div className="fd fd-right">
        <div className="fd-face fd-front">
          <span className="fd-ribbon-v" />
          <span className="fd-ribbon-h" />
          <span className="fd-text">Angelina</span>
          <span className="fd-snow">❄</span>
          <span className="fd-knob" />
        </div>
        <div className="fd-face fd-back" />
      </div>
    </div>
  )
}
