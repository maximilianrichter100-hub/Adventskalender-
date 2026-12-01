import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { celebrate } from '../../lib/confetti'

const THRESHOLD = 0.55

/**
 * Retina-Rubbellos mit Touch & Maus.
 * children = darunterliegender Gewinn-Inhalt.
 */
export default function ScratchCard({ revealed, onReveal, height = 220, children }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const moves = useRef(0)
  const [progress, setProgress] = useState(revealed ? 1 : 0)
  const [done, setDone] = useState(revealed)
  const [initiallyRevealed] = useState(revealed)
  const doneRef = useRef(revealed)

  const paintCover = useCallback(() => {
    const c = canvas.current
    const w = wrap.current
    if (!c || !w) return
    const dpr = window.devicePixelRatio || 1
    const W = w.clientWidth
    const H = w.clientHeight
    c.width = Math.round(W * dpr)
    c.height = Math.round(H * dpr)
    c.style.width = `${W}px`
    c.style.height = `${H}px`
    const ctx = c.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    // Goldene Rubbelschicht
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, '#f6d3dd')
    g.addColorStop(0.35, '#e8b3c4')
    g.addColorStop(0.65, '#f7dde5')
    g.addColorStop(1, '#dca0b4')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    // Glanz-Streifen
    ctx.globalAlpha = 0.18
    ctx.fillStyle = '#ffffff'
    for (let x = -H; x < W; x += 26) {
      ctx.beginPath()
      ctx.moveTo(x, H)
      ctx.lineTo(x + H, 0)
      ctx.lineTo(x + H + 8, 0)
      ctx.lineTo(x + 8, H)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    // Schneeflocken
    const rand = mulberry(7)
    for (let i = 0; i < 26; i++) drawFlake(ctx, rand() * W, rand() * H, 5 + rand() * 9, `rgba(255,255,255,${0.35 + rand() * 0.4})`)
    // Text
    ctx.fillStyle = 'rgba(45,79,168,0.9)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 ${Math.round(Math.min(34, W / 10))}px Caveat, cursive`
    ctx.fillText('Für dich ♥', W / 2, H / 2 - 12)
    ctx.font = `700 13px Nunito, system-ui, sans-serif`
    ctx.fillStyle = 'rgba(45,79,168,0.75)'
    ctx.fillText('mit dem Finger freirubbeln', W / 2, H / 2 + 18)
  }, [])

  useEffect(() => {
    if (doneRef.current) return
    paintCover()
    const ro = new ResizeObserver(() => {
      // nur neu zeichnen, solange noch nicht gerubbelt wurde
      if (moves.current === 0) paintCover()
    })
    ro.observe(wrap.current)
    document.fonts?.ready?.then(() => moves.current === 0 && paintCover())
    return () => ro.disconnect()
  }, [paintCover])

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const scratch = (p) => {
    const c = canvas.current
    const ctx = c.getContext('2d')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 38
    ctx.beginPath()
    const from = last.current || p
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(p.x, p.y, 19, 0, Math.PI * 2)
    ctx.fill()
    last.current = p
    moves.current++
    if (moves.current % 6 === 0) measure()
  }

  const measure = () => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')
    const { data } = ctx.getImageData(0, 0, c.width, c.height)
    let clear = 0
    let total = 0
    const step = 4 * 24 // jedes 24. Pixel
    for (let i = 3; i < data.length; i += step) {
      total++
      if (data[i] < 40) clear++
    }
    const pr = clear / total
    setProgress(pr)
    if (pr >= THRESHOLD && !doneRef.current) {
      doneRef.current = true
      setDone(true)
      setProgress(1)
      celebrate()
      onReveal?.()
    }
  }

  const onDown = (e) => {
    if (done) return
    e.preventDefault()
    canvas.current.setPointerCapture?.(e.pointerId)
    drawing.current = true
    last.current = null
    scratch(point(e))
  }
  const onMove = (e) => {
    if (!drawing.current || done) return
    e.preventDefault()
    scratch(point(e))
  }
  const onUp = () => {
    drawing.current = false
    last.current = null
    if (!done) measure()
  }

  return (
    <div>
      <div ref={wrap} className="relative overflow-hidden rounded-3xl border-2 border-ink bg-paper shadow-[4px_5px_0_rgb(var(--ink-rgb))]" style={{ height }}>
        <div className="absolute inset-0 flex items-center justify-center p-5 text-center">{children}</div>
        {!done && <div className="scratch-shine" />}
        {!done && progress < 0.05 && <div className="scratch-hint">← rubbel mich</div>}
        {!initiallyRevealed && (
        <motion.canvas
          ref={canvas}
          className="absolute inset-0 touch-none select-none cursor-grab"
          initial={false}
          animate={done ? { opacity: 0, scale: 1.05 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          style={{ pointerEvents: done ? 'none' : 'auto' }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={onUp}
        />
        )}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent/10">
          <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent transition-[width] duration-300" style={{ width: `${Math.min(100, (progress / THRESHOLD) * 100)}%` }} />
        </div>
        <span className="w-20 text-right text-[11px] font-medium text-ink/60 tabular-nums">{done ? 'Freigerubbelt!' : `${Math.round(Math.min(1, progress / THRESHOLD) * 100)} %`}</span>
      </div>
    </div>
  )
}

function mulberry(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function drawFlake(ctx, x, y, r, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.4
  ctx.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, r)
    ctx.moveTo(0, r * 0.55)
    ctx.lineTo(r * 0.25, r * 0.75)
    ctx.moveTo(0, r * 0.55)
    ctx.lineTo(-r * 0.25, r * 0.75)
    ctx.stroke()
  }
  ctx.restore()
}
