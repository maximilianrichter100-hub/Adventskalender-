import { useEffect, useState } from 'react'
import { getCountdown } from '../../lib/time'

/** Läuft live: Tage · Std · Min · Sek bis ich bei dir bin */
export default function Countdown({ compact = false }) {
  const [cd, setCd] = useState(() => getCountdown())
  useEffect(() => {
    const t = setInterval(() => setCd(getCountdown()), 1000)
    return () => clearInterval(t)
  }, [])
  if (cd.done) return <span className="cd-done">Ich bin da ♥</span>
  const pad = (n) => String(n).padStart(2, '0')
  const parts = [
    [cd.days, cd.days === 1 ? 'Tag' : 'Tage'],
    [pad(cd.hours), 'Std'],
    [pad(cd.minutes), 'Min'],
    [pad(cd.seconds), 'Sek'],
  ]
  if (compact) return <span className="tabular-nums">{`${cd.days} ${cd.days === 1 ? 'Tag' : 'Tage'} ${pad(cd.hours)}:${pad(cd.minutes)}:${pad(cd.seconds)}`}</span>
  return (
    <div className="cd-box">
      {parts.map(([v, l]) => (
        <div key={l} className="cd-cell">
          <b className="tabular-nums">{v}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}
