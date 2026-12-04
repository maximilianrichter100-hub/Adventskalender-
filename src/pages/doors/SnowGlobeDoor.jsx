import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Download, Lightbulb, Smartphone, Snowflake } from 'lucide-react'
import DoorLayout from '../DoorLayout'

const IMG = './media/snowglobe.jpg'
// Lage der Glaskugel im Bild (in % der Bildbreite/-höhe)
const GLOBE = { left: 6.4, top: 11.8, width: 87.2 }
const FLAKES = 160

export default function SnowGlobeDoor({ door }) {
  const canvasRef = useRef(null)
  const flakes = useRef([])
  const taps = useRef([])
  const sensorOn = useRef(false)
  const shakeCtl = useAnimationControls()
  const [light, setLight] = useState(true)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [info, setInfo] = useState(false)

  // Schnee-Simulation
  useEffect(() => {
    const c = canvasRef.current
    const ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let W = 0
    let raf
    const size = () => {
      W = c.clientWidth
      c.width = W * dpr
      c.height = W * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    flakes.current = Array.from({ length: FLAKES }, () => ({
      x: Math.random(), y: Math.random(), vx: 0, vy: 0,
      r: 0.6 + Math.random() * 2.2, ph: Math.random() * 6.28, gold: false,
    }))
    const tick = () => {
      ctx.clearRect(0, 0, W, W)
      for (const f of flakes.current) {
        f.ph += 0.02
        f.vx *= 0.96
        f.vy = f.vy * 0.96 + 0.00004 * (1 + f.r)
        f.x += f.vx + Math.sin(f.ph) * 0.0006
        f.y += f.vy + 0.0007 * (0.5 + f.r / 3)
        // in der Kugel halten
        const dx = f.x - 0.5
        const dy = f.y - 0.5
        const d = Math.hypot(dx, dy)
        if (d > 0.47) {
          if (f.y > 0.75) {
            // unten gelandet → oben neu
            if (f.gold) f.dead = true
            f.x = 0.3 + Math.random() * 0.4
            f.y = 0.08 + Math.random() * 0.1
            f.vx = f.vy = 0
          } else {
            f.x = 0.5 + (dx / d) * 0.47
            f.y = 0.5 + (dy / d) * 0.47
            f.vx *= -0.4
            f.vy *= -0.4
          }
        }
        ctx.beginPath()
        ctx.arc(f.x * W, f.y * W, f.r * (W / 300), 0, 6.283)
        ctx.fillStyle = f.gold ? `rgba(255,210,110,${0.7 + Math.sin(f.ph * 3) * 0.3})` : 'rgba(255,255,255,0.9)'
        ctx.fill()
      }
      flakes.current = flakes.current.filter((f) => !f.dead)
      raf = requestAnimationFrame(tick)
    }
    tick()
    window.addEventListener('resize', size)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
    }
  }, [])

  const swirl = (power = 1) => {
    shakeCtl.start({ rotate: [0, -5, 5, -3, 3, 0], x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.6 } })
    for (const f of flakes.current) {
      const a = Math.atan2(f.y - 0.5, f.x - 0.5) + (Math.random() - 0.5)
      f.vx += Math.cos(a) * 0.012 * power * Math.random()
      f.vy -= (0.012 + Math.random() * 0.02) * power
    }
    navigator.vibrate?.(40)
  }

  const goldBurst = () => {
    for (let i = 0; i < 60; i++) {
      flakes.current.push({ x: 0.5, y: 0.45, vx: (Math.random() - 0.5) * 0.03, vy: -Math.random() * 0.03, r: 0.8 + Math.random() * 2, ph: Math.random() * 6, gold: true })
    }
    swirl(1.3)
  }

  const onTap = () => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 1200), now]
    if (taps.current.length >= 3) {
      taps.current = []
      goldBurst()
    } else swirl(0.5)
  }

  // Handy-Schütteln + Neigung
  const startSensor = async () => {
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) {
        if ((await DeviceMotionEvent.requestPermission()) !== 'granted') return
      }
    } catch {
      return
    }
    if (sensorOn.current) return
    sensorOn.current = true
    let last = null
    let lastShake = 0
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity
      if (!a) return
      if (last) {
        const delta = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z)
        if (delta > 22 && Date.now() - lastShake > 500) {
          lastShake = Date.now()
          swirl(1)
        }
      }
      last = { x: a.x, y: a.y, z: a.z }
    })
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return
      setTilt({ x: Math.max(-12, Math.min(12, (e.beta - 45) / 3)), y: Math.max(-12, Math.min(12, e.gamma / 3)) })
    })
  }

  const shakeButton = () => {
    startSensor()
    swirl(1)
  }

  // Wischen über die Kugel + Tilt mit Finger/Maus
  const lastMove = useRef(null)
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    setTilt({ x: -py * 16, y: px * 16 })
    const now = Date.now()
    if (e.pointerType !== 'mouse' && lastMove.current) {
      const v = Math.hypot(e.clientX - lastMove.current.x, e.clientY - lastMove.current.y) / Math.max(1, now - lastMove.current.t)
      if (v > 1.2) swirl(0.4)
    }
    lastMove.current = { x: e.clientX, y: e.clientY, t: now }
  }

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[400px]">
        <h1 className="text-center font-hand text-[40px] font-bold leading-none text-ink">Unsere Schneekugel ❄️</h1>
        <p className="mt-1 text-center text-[14px] font-semibold text-ink/75">Schüttel sie, wisch drüber – oder tipp 3× schnell auf die Kugel ✨</p>

        <div className="mt-4 rounded-[26px] bg-[#1d2238] p-3 shadow-[3px_4px_0_rgb(var(--ink-rgb))]" style={{ perspective: 900 }}>
          <motion.div animate={shakeCtl}>
            <motion.div
              className="relative touch-none select-none overflow-hidden rounded-[20px] border-2 border-white/20"
              animate={{ rotateX: tilt.x, rotateY: tilt.y }}
              transition={{ type: 'spring', stiffness: 120, damping: 14 }}
              onPointerMove={onMove}
              onPointerLeave={() => setTilt({ x: 0, y: 0 })}
              onClick={onTap}
            >
              <img src={IMG} alt="Schneekugel mit uns beiden" draggable={false} className={`block w-full transition-[filter] duration-700 ${light ? '' : 'brightness-75 saturate-75 hue-rotate-[8deg]'}`} />
              {/* Glaskugel-Bereich */}
              <div className="pointer-events-none absolute overflow-hidden rounded-full" style={{ left: `${GLOBE.left}%`, top: `${GLOBE.top}%`, width: `${GLOBE.width}%`, aspectRatio: '1' }}>
                <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: light ? 1 : 0, background: 'radial-gradient(circle at 50% 45%, rgba(255,196,110,.35), rgba(255,170,80,.08) 45%, transparent 65%)', mixBlendMode: 'screen' }} />
                {light &&
                  [[46, 22], [52, 28], [44, 33], [55, 36], [48, 41], [42, 45], [57, 47], [50, 50]].map(([x, y], i) => (
                    <motion.span key={i} className="absolute h-2 w-2 rounded-full" style={{ left: `${x}%`, top: `${y}%`, background: '#ffd27a', boxShadow: '0 0 10px 4px rgba(255,200,100,.8)' }} animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }} transition={{ duration: 1.4 + (i % 3) * 0.4, repeat: Infinity, delay: i * 0.2 }} />
                  ))}
                <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
              </div>
            </motion.div>
          </motion.div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={shakeButton} className="flex items-center justify-center gap-2 rounded-2xl bg-white/90 py-3 text-[16px] font-extrabold text-ink">
              <Snowflake className="h-5 w-5" /> Schütteln ❄️
            </button>
            <button type="button" onClick={() => setLight((l) => !l)} className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-[16px] font-extrabold ${light ? 'bg-[#ffd27a] text-[#5a3b00]' : 'bg-white/15 text-white'}`}>
              <Lightbulb className="h-5 w-5" /> Licht {light ? 'an' : 'aus'} 💡
            </button>
          </div>
        </div>

        <div className="mt-3 flex justify-center gap-2 text-[12px] font-bold text-ink/75">
          <a href={IMG} download="angelina-schneekugel.jpg" className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/30 px-3 py-1.5">
            <Download className="h-4 w-4" /> Für Sperrbildschirm speichern
          </a>
          <button type="button" onClick={() => setInfo((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/30 px-3 py-1.5">
            <Smartphone className="h-4 w-4" /> Auf Homescreen
          </button>
        </div>
        <AnimatePresence>
          {info && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 rounded-2xl bg-white/70 px-4 py-2 text-center text-[13px] font-semibold text-ink">
              In Safari unten auf „Teilen“ tippen
              <br />→ „Zum Home-Bildschirm“ – fertig, dein Kalender als App ♥
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}
