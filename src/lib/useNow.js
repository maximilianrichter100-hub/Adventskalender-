import { useEffect, useState } from 'react'
import { getNow } from './time'

/** Re-rendert regelmäßig mit der aktuellen (ggf. simulierten) Zeit */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(getNow)
  useEffect(() => {
    const id = setInterval(() => setNow(getNow()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
