import { useEffect, useState } from 'react'

/** Prüft per HEAD-Request, ob eine Mediendatei existiert (iOS lädt Metadaten oft erst beim Tippen). */
export function useMediaExists(src) {
  const [exists, setExists] = useState(null)
  useEffect(() => {
    let alive = true
    if (!src) {
      setExists(false)
      return
    }
    fetch(src, { method: 'HEAD', cache: 'no-store' })
      .then((r) => {
        const type = r.headers.get('content-type') || ''
        alive && setExists(r.ok && !type.includes('text/html'))
      })
      .catch(() => alive && setExists(false))
    return () => {
      alive = false
    }
  }, [src])
  return exists
}
