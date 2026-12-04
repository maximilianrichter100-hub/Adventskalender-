import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Download, Lightbulb, Smartphone, Snowflake } from 'lucide-react'
import DoorLayout from '../DoorLayout'

const IMG = './media/snowglobe.jpg'

const GIFT_CSS = `
.sg-stars{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 12% 20%,#fff8,transparent),radial-gradient(1px 1px at 70% 12%,#fff9,transparent),radial-gradient(1.5px 1.5px at 85% 40%,#fff7,transparent),radial-gradient(1px 1px at 30% 70%,#fff6,transparent),radial-gradient(1.5px 1.5px at 55% 85%,#fff5,transparent)}
.gift{position:absolute;inset:0;display:grid;place-items:center;cursor:pointer;transform-style:preserve-3d}
.gift-float{transform-style:preserve-3d;rotate:x -18deg}
.gift-box{position:relative;width:170px;height:150px;transform-style:preserve-3d}
.gf{position:absolute;left:0;top:0;width:170px;height:150px;background:#e3b3c1 linear-gradient(90deg,transparent 42%,#4366c6 42%,#4366c6 58%,transparent 58%);border:2.5px solid #4366c6;border-radius:6px;transition:transform 1s cubic-bezier(.5,-0.3,.4,1.4) .55s}
.gf-front{transform-origin:50% 100%;transform:translateZ(85px)}
.gf-back{transform-origin:50% 100%;transform:rotateY(180deg) translateZ(85px)}
.gf-left{width:170px;transform-origin:50% 100%;transform:rotateY(-90deg) translateZ(85px)}
.gf-right{width:170px;transform-origin:50% 100%;transform:rotateY(90deg) translateZ(85px)}
.gf-bottom{height:170px;top:-10px;background:#c993a3;transform:rotateX(90deg) translateZ(-85px)}
.is-open .gf-front{transform:translateZ(85px) rotateX(-96deg)}
.is-open .gf-back{transform:rotateY(180deg) translateZ(85px) rotateX(-96deg)}
.is-open .gf-left{transform:rotateY(-90deg) translateZ(85px) rotateX(-96deg)}
.is-open .gf-right{transform:rotateY(90deg) translateZ(85px) rotateX(-96deg)}
.gift-lid{position:absolute;left:-8px;top:-30px;width:186px;height:186px;transform-style:preserve-3d;transform:translateY(0);transition:transform .9s cubic-bezier(.3,-0.4,.5,1) .1s,opacity .4s .8s}
.is-open .gift-lid{transform:translateY(-260px) translateX(90px) rotateZ(35deg) rotateX(40deg);opacity:0}
.gl{position:absolute;background:#f3dbe2 linear-gradient(90deg,transparent 42%,#4366c6 42%,#4366c6 58%,transparent 58%);border:2.5px solid #4366c6;border-radius:5px}
.gl-top{width:186px;height:186px;top:-93px;transform:rotateX(90deg);background:#f3dbe2 linear-gradient(90deg,transparent 42%,#4366c6 42%,#4366c6 58%,transparent 58%),linear-gradient(0deg,transparent 42%,#4366c6 42%,#4366c6 58%,transparent 58%)}
.gl-front{width:186px;height:32px;transform:translateZ(93px)}
.gl-back{width:186px;height:32px;transform:rotateY(180deg) translateZ(93px)}
.gl-left{width:186px;height:32px;transform:rotateY(-90deg) translateZ(93px)}
.gl-right{width:186px;height:32px;transform:rotateY(90deg) translateZ(93px)}
.gift-bow{position:absolute;left:93px;top:0;transform:translate(-50%,-100%);display:flex;gap:2px}
.gift-bow span{display:block;width:46px;height:26px;border:6px solid #4366c6;border-radius:50%;background:#5b7ad6}
.gift-bow span:first-child{transform:rotate(-20deg) translateX(4px)}.gift-bow span:last-child{transform:rotate(20deg) translateX(-4px)}
.sg-halo{position:absolute;top:8%;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(255,205,120,.45),rgba(255,180,90,.12) 45%,transparent 70%);filter:blur(6px);transition:opacity .7s}
.sg-glass{position:relative;width:250px;height:250px;border-radius:50%;overflow:hidden;transform:translateZ(20px);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),inset -18px -22px 40px rgba(0,0,0,.35),inset 14px 16px 30px rgba(255,255,255,.25),0 0 40px rgba(255,210,140,.25)}
.sg-shine{position:absolute;inset:0;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse 30% 18% at 30% 20%,rgba(255,255,255,.75),transparent 70%),radial-gradient(ellipse 12% 30% at 82% 55%,rgba(255,255,255,.3),transparent 70%),radial-gradient(circle at 50% 50%,transparent 62%,rgba(255,255,255,.18) 70%,transparent 72%)}
.sg-base{margin-top:-26px;width:210px;height:58px;border-radius:12px 12px 30px 30px/12px 12px 22px 22px;background:linear-gradient(180deg,#a86e44,#7a4a2b 60%,#5c361f);box-shadow:inset 0 6px 0 rgba(255,255,255,.18),inset 0 -6px 10px rgba(0,0,0,.3);display:grid;place-items:center;position:relative;z-index:2}
.sg-base span{margin-top:14px;font:700 15px/1 Caveat,cursive;color:#f6e2c8;letter-spacing:.02em}
.gift-wiggle{animation:gwig 2.6s ease-in-out infinite}
@keyframes gwig{0%,70%,100%{transform:none}74%{transform:rotateZ(-5deg) translateY(-6px)}78%{transform:rotateZ(5deg)}82%{transform:rotateZ(-3deg) translateY(-3px)}86%{transform:rotateZ(2deg)}90%{transform:none}}
.sg-bokeh{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,214,150,.9),rgba(255,214,150,0) 70%);pointer-events:none}
.sg-rays{position:absolute;left:50%;top:48%;width:700px;height:700px;margin:-350px 0 0 -350px;border-radius:50%;background:repeating-conic-gradient(rgba(255,220,150,.35) 0 8deg,transparent 8deg 22deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 62%);mask:radial-gradient(circle,#000 10%,transparent 62%);animation:rays 2s ease-out forwards;pointer-events:none}
@keyframes rays{0%{transform:scale(.1) rotate(0);opacity:0}25%{opacity:1}100%{transform:scale(1.2) rotate(70deg);opacity:0}}
.sg-reflect{width:250px;height:90px;margin-top:4px;border-radius:50%/40%;background-size:250px 250px;background-position:center top;transform:scaleY(-1);opacity:.22;filter:blur(5px);-webkit-mask:linear-gradient(to top,#000,transparent 80%);mask:linear-gradient(to top,#000,transparent 80%)}
.sg-shadow{width:190px;height:22px;margin-top:6px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 70%)}
`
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
  const [tilt, setTiltState] = useState({ x: 0, y: 0 })
  const tiltRef = useRef({ x: 0, y: 0 })
  const setTilt = (t) => {
    tiltRef.current = t
    setTiltState(t)
  }
  const [info, setInfo] = useState(false)

  const [ready, setReady] = useState(false)
  // Schnee-Simulation (startet, sobald die Kugel da ist)
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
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
        ctx.arc(f.x * W + tiltRef.current.y * f.r * 1.4, f.y * W - tiltRef.current.x * f.r * 1.4, f.r * (W / 300), 0, 6.283)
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
  }, [ready])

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
    setTilt({ x: -py * 22, y: px * 40 })
    const now = Date.now()
    if (e.pointerType !== 'mouse' && lastMove.current) {
      const v = Math.hypot(e.clientX - lastMove.current.x, e.clientY - lastMove.current.y) / Math.max(1, now - lastMove.current.t)
      if (v > 1.2) swirl(0.4)
    }
    lastMove.current = { x: e.clientX, y: e.clientY, t: now }
  }

  const [phase, setPhase] = useState('gift') // gift → opening → open
  const unwrap = () => {
    if (phase !== 'gift') return
    startSensor() // iPhone-Erlaubnis fürs Schütteln direkt beim Auspacken
    setPhase('opening')
    navigator.vibrate?.([30, 60, 30])
    setTimeout(() => {
      setPhase('open')
      setTimeout(() => goldBurst(), 400)
    }, 1900)
  }

  return (
    <DoorLayout door={door}>
      <style>{GIFT_CSS}</style>
      <div className="mx-auto w-full max-w-[400px]">
        <h1 className="text-center font-hand text-[40px] font-bold leading-none text-ink">{phase === 'open' ? 'Unsere Schneekugel ❄️' : 'Ein Geschenk für dich 🎁'}</h1>
        <p className="mt-1 text-center text-[14px] font-semibold text-ink/75">
          {phase === 'open' ? 'Schüttel dein Handy, wisch drüber – oder tipp 3× schnell auf die Kugel ✨' : 'Tipp aufs Geschenk, um es auszupacken'}
        </p>

        <div className="relative mt-4 overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_50%_35%,#2c3458,#141829_75%)] px-3 pb-3 pt-6 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          <div className="sg-stars" />
          {[...Array(9)].map((_, i) => (
            <motion.span key={i} className="sg-bokeh" style={{ left: `${(i * 37) % 95}%`, top: `${(i * 53) % 90}%`, width: 14 + (i % 4) * 10, height: 14 + (i % 4) * 10 }} animate={{ y: [0, -18, 0], opacity: [0.15, 0.45, 0.15] }} transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: i * 0.4 }} />
          ))}
          {phase === 'opening' && <div className="sg-rays" />}
          <div className="relative mx-auto h-[400px] w-full" style={{ perspective: 1000 }}>
            {/* ---------- Geschenk ---------- */}
            {phase !== 'open' && (
              <div className={`gift ${phase === 'opening' ? 'is-open' : ''}`} onClick={unwrap}>
                <motion.div className="gift-float" animate={phase === 'gift' ? { y: [0, -10, 0], rotateY: [-28, -18, -28] } : {}} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
                  <div className={`gift-box ${phase === 'gift' ? 'gift-wiggle' : ''}`}>
                    <div className="gf gf-front" /><div className="gf gf-back" /><div className="gf gf-left" /><div className="gf gf-right" /><div className="gf gf-bottom" />
                    <div className="gift-lid">
                      <div className="gl gl-top" /><div className="gl gl-front" /><div className="gl gl-back" /><div className="gl gl-left" /><div className="gl gl-right" />
                      <div className="gift-bow"><span /><span /></div>
                    </div>
                  </div>
                </motion.div>
                {phase === 'gift' && (
                  <motion.div className="absolute inset-x-0 bottom-2 text-center font-hand text-[26px] font-bold text-white" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.6, repeat: Infinity }}>
                    Tippen zum Auspacken 👆
                  </motion.div>
                )}
              </div>
            )}

            {/* ---------- 3D-Schneekugel ---------- */}
            <AnimatePresence>
              {phase !== 'gift' && (
                <motion.div
                  className="absolute inset-0 flex flex-col items-center justify-center"
                  initial={{ y: 160, scale: 0.3, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  transition={{ delay: phase === 'opening' ? 1.1 : 0, type: 'spring', stiffness: 90, damping: 12 }}
                >
                  <div className="sg-halo" style={{ opacity: light ? 1 : 0.25 }} />
                  <motion.div animate={shakeCtl} style={{ transformStyle: 'preserve-3d' }}>
                    <motion.div
                      animate={{ y: [0, -12, 0], rotateY: [-10, 10, -10] }}
                      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ transformStyle: 'preserve-3d' }}
                      className="relative flex flex-col items-center"
                    >
                      <motion.div animate={{ rotateY: tilt.y, rotateX: tilt.x }} transition={{ type: 'spring', stiffness: 90, damping: 11 }} style={{ transformStyle: 'preserve-3d' }} className="flex flex-col items-center">
                      <div
                        className="sg-glass touch-none select-none"
                        onPointerMove={onMove}
                        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                        onClick={onTap}
                      >
                        <img src="./media/snowglobe-inner.jpg" alt="" draggable={false} className={`absolute inset-0 h-full w-full object-cover transition-[filter,transform] duration-500 ${light ? '' : 'brightness-75 saturate-75'}`} style={{ transform: `translate(${-tilt.y * 0.9}px, ${tilt.x * 0.9}px) scale(1.16)` }} />
                        <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: light ? 1 : 0, background: 'radial-gradient(circle at 50% 42%, rgba(255,196,110,.35), transparent 60%)', mixBlendMode: 'screen' }} />
                        {light &&
                          [[46, 22], [52, 28], [44, 33], [55, 36], [48, 41], [42, 45], [57, 47]].map(([x, y], i) => (
                            <motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full" style={{ left: `${x}%`, top: `${y}%`, background: '#ffd27a', boxShadow: '0 0 8px 3px rgba(255,200,100,.8)' }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.3 + (i % 3) * 0.4, repeat: Infinity, delay: i * 0.2 }} />
                          ))}
                        <canvas ref={(el) => { canvasRef.current = el; if (el && !ready) setReady(true) }} className="absolute inset-0 h-full w-full" />
                        <div className="sg-shine transition-transform duration-500" style={{ transform: `translate(${tilt.y * 1.1}px, ${-tilt.x * 1.1}px)` }} />
                      </div>
                      <div className="sg-base"><span>Angelina & Maxi · 2026</span></div>
                      </motion.div>
                      <div className="sg-reflect" style={{ backgroundImage: 'url(./media/snowglobe-inner.jpg)' }} />
                    </motion.div>
                  </motion.div>
                  <motion.div className="sg-shadow" animate={{ scaleX: [1, 0.85, 1], opacity: [0.5, 0.35, 0.5] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {phase === 'open' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative mt-1 grid grid-cols-2 gap-2">
              <button type="button" onClick={shakeButton} className="flex items-center justify-center gap-2 rounded-2xl bg-white/90 py-3 text-[16px] font-extrabold text-ink">
                <Snowflake className="h-5 w-5" /> Schütteln ❄️
              </button>
              <button type="button" onClick={() => setLight((l) => !l)} className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-[16px] font-extrabold ${light ? 'bg-[#ffd27a] text-[#5a3b00]' : 'bg-white/15 text-white'}`}>
                <Lightbulb className="h-5 w-5" /> Licht {light ? 'an' : 'aus'} 💡
              </button>
            </motion.div>
          )}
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
