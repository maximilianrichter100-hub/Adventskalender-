import { useEffect, useRef } from 'react'

const GLITTER = ['#f6c3d2', '#c9d8f2', '#ffffff']

/** Fallender Schnee als Retina-Canvas über der ganzen Welt */
export default function Snow({ active = true, color = '#ffffff' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let flakes = []
    let raf = 0
    let last = performance.now()

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(220, (w * h) / 5200))
      flakes = Array.from({ length: n }, () => makeFlake(true))
    }
    const makeFlake = (anywhere) => {
      const r = Math.random() < 0.12 ? 3 + Math.random() * 2 : 1 + Math.random() * 2
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r,
        vy: 18 + r * 12 + Math.random() * 14,
        sway: 10 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        a: 0.55 + Math.random() * 0.45,
        star: r > 3,
        rot: Math.random() * Math.PI,
        glit: Math.random() < 0.14 ? GLITTER[Math.floor(Math.random() * GLITTER.length)] : null,
      }
    }
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = color
      ctx.strokeStyle = color
      for (const f of flakes) {
        f.y += f.vy * dt
        f.phase += dt * 1.2
        f.rot += dt * 0.6
        const x = f.x + Math.sin(f.phase) * f.sway
        if (f.y > h + 10) Object.assign(f, makeFlake(false))
        ctx.globalAlpha = f.a
        if (f.glit) {
          // funkelnder Glitzer-Flake
          const tw = 0.5 + 0.5 * Math.sin(f.phase * 4)
          ctx.save()
          ctx.translate(x, f.y)
          ctx.rotate(f.rot)
          ctx.globalAlpha = 0.35 + tw * 0.65
          ctx.fillStyle = f.glit
          const s = 1.6 + f.r * (0.8 + tw * 0.7)
          ctx.beginPath()
          ctx.moveTo(0, -s * 1.6)
          ctx.quadraticCurveTo(0, 0, s * 1.6, 0)
          ctx.quadraticCurveTo(0, 0, 0, s * 1.6)
          ctx.quadraticCurveTo(0, 0, -s * 1.6, 0)
          ctx.quadraticCurveTo(0, 0, 0, -s * 1.6)
          ctx.fill()
          ctx.restore()
          ctx.fillStyle = color
        } else if (f.star) {
          ctx.save()
          ctx.translate(x, f.y)
          ctx.rotate(f.rot)
          ctx.lineWidth = 1.2
          ctx.lineCap = 'round'
          ctx.beginPath()
          for (let i = 0; i < 3; i++) {
            const a = (i * Math.PI) / 3
            ctx.moveTo(-Math.cos(a) * f.r * 1.6, -Math.sin(a) * f.r * 1.6)
            ctx.lineTo(Math.cos(a) * f.r * 1.6, Math.sin(a) * f.r * 1.6)
          }
          ctx.stroke()
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [active, color])

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}
