import confetti from 'canvas-confetti'

const COLORS = ['#efb9ca', '#d6668a', '#ffffff', '#3557b4', '#c9d8f2']

export function celebrate() {
  const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 9999 }
  confetti({ ...base, particleCount: 90, spread: 75, origin: { y: 0.65 } })
  setTimeout(() => confetti({ ...base, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } }), 180)
  setTimeout(() => confetti({ ...base, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } }), 300)
}
