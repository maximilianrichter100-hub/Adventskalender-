// Geräusche als echte Audio-Dateien (laufen am iPhone zuverlässig, auch im Lautlos-Modus)
const NAMES = ['knock', 'clicks', 'star', 'creak', 'boom', 'sparkle', 'rumble', 'foil', 'rip', 'whoosh', 'sad']
const pools = {}
let unlocked = false

export function unlockSounds() {
  if (unlocked) return
  unlocked = true
  for (const n of NAMES) {
    pools[n] = [0, 1].map(() => {
      const a = new Audio(`./media/sfx/${n}.mp3`)
      a.preload = 'auto'
      a.muted = true
      a.play()
        .then(() => {
          a.pause()
          a.currentTime = 0
          a.muted = false
        })
        .catch(() => (a.muted = false))
      return a
    })
  }
}

export function playSound(name, volume = 1) {
  if (!unlocked) unlockSounds()
  const pool = pools[name]
  if (!pool) return
  const a = pool.find((x) => x.paused || x.ended) || pool[0]
  try {
    a.muted = false
    a.volume = volume
    a.currentTime = 0
    a.play().catch(() => {})
  } catch {
    /* ignore */
  }
}
