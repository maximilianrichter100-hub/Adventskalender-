import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowRight, Download, Maximize } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { sfx, unlockAudio } from './sfx'
import { playSound, unlockSounds } from './sounds'

const ART = './media/photos/card-full.jpg'
const VIDEO = './media/day7.mp4'

const CSS = `
.hc-scene{perspective:1200px}
.hc-card{position:relative;width:min(70vw,270px);aspect-ratio:3/5;border-radius:16px;transform-style:preserve-3d}
.hc-face{position:absolute;inset:0;border-radius:16px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.hc-front{padding:7px;background:linear-gradient(135deg,#d8d8e0,#ffffff 20%,#9aa3b8 40%,#f4f4fb 60%,#b9c0d4 80%,#ffffff);box-shadow:0 25px 50px rgba(0,0,0,.55)}
.hc-front-in{position:relative;height:100%;border-radius:10px;overflow:hidden;background:#111}
.hc-front-in img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%}
.hc-rainbow{position:absolute;inset:0;pointer-events:none;mix-blend-mode:color-dodge;opacity:.42;
  background:repeating-linear-gradient(var(--ang,115deg),#ff3d8b 0%,#ffcc3d 5%,#3dffb2 10%,#3db8ff 15%,#b33dff 20%,#ff3d8b 25%);
  background-size:400% 400%;background-position:var(--mx,50%) var(--my,50%);filter:saturate(1.4) brightness(1.05);
  -webkit-mask-image:radial-gradient(farthest-corner at var(--gx,50%) var(--gy,40%),#000 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,.85) 100%);mask-image:radial-gradient(farthest-corner at var(--gx,50%) var(--gy,40%),#000 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,.85) 100%)}
.hc-glitter{position:absolute;inset:0;pointer-events:none;mix-blend-mode:color-dodge;opacity:.55;
  background-image:radial-gradient(1.4px 1.4px at 10% 20%,#fff,transparent),radial-gradient(1.2px 1.2px at 30% 70%,#fff,transparent),radial-gradient(1.6px 1.6px at 55% 35%,#fff,transparent),radial-gradient(1.2px 1.2px at 75% 80%,#fff,transparent),radial-gradient(1.4px 1.4px at 90% 15%,#fff,transparent),radial-gradient(1px 1px at 45% 90%,#fff,transparent);
  background-size:46px 46px,58px 58px,52px 52px,64px 64px,40px 40px,70px 70px;background-position:calc(var(--mx,50%) * -1) var(--my,50%)}
.hc-shine{position:absolute;inset:-20%;pointer-events:none;mix-blend-mode:overlay;
  background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.95) calc(var(--mx,50%) - 6%),rgba(255,255,255,0) calc(var(--mx,50%) + 6%),transparent 70%)}
.hc-glare{position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;
  background:radial-gradient(farthest-corner circle at var(--gx,50%) var(--gy,30%),rgba(255,255,255,.9) 0%,rgba(255,255,255,.15) 30%,rgba(0,0,0,.35) 100%)}
.hc-title{position:absolute;left:0;right:0;bottom:0;padding:34px 12px 12px;background:linear-gradient(180deg,transparent,rgba(5,8,25,.85));text-align:center}
.hc-name{font:900 34px/1 'Inter',system-ui;letter-spacing:.12em;color:transparent;
  background:linear-gradient(100deg,#fff 0%,#ffd6f0 15%,#c9f3ff 30%,#fff7c2 45%,#e1c9ff 60%,#fff 75%);background-size:300% 100%;background-position:var(--mx,50%) 0;
  -webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}
.hc-sub{margin-top:5px;font:800 9.5px/1 'Inter';letter-spacing:.3em;color:#e9ecff}
.hc-stars{margin-top:6px;font-size:12px;letter-spacing:4px;color:#ffe27a;text-shadow:0 0 8px rgba(255,220,120,.9)}
.hc-badge{position:absolute;top:10px;right:10px;padding:3px 8px;border-radius:999px;font:900 9px/1.3 'Inter';letter-spacing:.12em;color:#1c1c2e;
  background:linear-gradient(100deg,#fff,#ffd6f0,#c9f3ff,#fff7c2,#fff);background-size:300% 100%;background-position:var(--mx,50%) 0;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.hc-back{transform:rotateY(180deg);background:radial-gradient(circle at 50% 45%,#4366c6,#141a33 72%);border:7px solid #e8e8f2;display:grid;place-items:center}
.hc-back-logo{width:64%;aspect-ratio:1;border-radius:50%;background:conic-gradient(#ff3d8b,#ffcc3d,#3dffb2,#3db8ff,#b33dff,#ff3d8b);display:grid;place-items:center;box-shadow:0 0 30px rgba(255,255,255,.35)}
.hc-back-logo span{width:80%;aspect-ratio:1;border-radius:50%;background:#141a33;display:grid;place-items:center;color:#fff;font:900 20px/1 'Inter';letter-spacing:.14em}
.bp{position:relative;width:min(64vw,240px);aspect-ratio:5/8.4;touch-action:none;user-select:none}
.bp-body{position:absolute;inset:0;border-radius:8px 8px 12px 12px;overflow:hidden;background:linear-gradient(160deg,#0e1440,#3a4fc0 40%,#b02a6a 75%,#ff8a4c);box-shadow:0 25px 50px rgba(0,0,0,.55)}
.bp-foil{position:absolute;inset:0;mix-blend-mode:color-dodge;opacity:.5;pointer-events:none;
  background:repeating-linear-gradient(var(--ang,120deg),#ff3d8b 0,#ffcc3d 4%,#3dffb2 8%,#3db8ff 12%,#b33dff 16%,#ff3d8b 20%);background-size:400% 400%;background-position:var(--mx,50%) var(--my,50%)}
.bp-wrinkle{position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:overlay;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0 7px,rgba(255,255,255,.35) 8px,rgba(0,0,0,.25) 10px,rgba(255,255,255,0) 14px)}
.bp-crimp{position:absolute;left:0;right:0;height:14px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.45) 0 3px,rgba(0,0,0,.2) 3px 6px)}
.bp-shine{position:absolute;inset:-30%;pointer-events:none;mix-blend-mode:overlay;background:linear-gradient(110deg,transparent 38%,rgba(255,255,255,.9) calc(var(--mx,50%) - 4%),transparent calc(var(--mx,50%) + 6%))}
`

async function renderCardPng() {
  const W = 1080
  const H = 1800
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const rr = (x, y, w, h, r) => {
    g.beginPath()
    g.moveTo(x + r, y)
    g.arcTo(x + w, y, x + w, y + h, r)
    g.arcTo(x + w, y + h, x, y + h, r)
    g.arcTo(x, y + h, x, y, r)
    g.arcTo(x, y, x + w, y, r)
    g.closePath()
  }
  let grd = g.createLinearGradient(0, 0, W, H)
  ;['#d8d8e0', '#ffffff', '#9aa3b8', '#f4f4fb', '#b9c0d4', '#ffffff'].forEach((col, i) => grd.addColorStop(i / 5, col))
  g.fillStyle = grd
  rr(0, 0, W, H, 64)
  g.fill()
  const img = await new Promise((res, rej) => {
    const i = new Image()
    i.onload = () => res(i)
    i.onerror = rej
    i.src = ART
  })
  const p = 28
  g.save()
  rr(p, p, W - 2 * p, H - 2 * p, 40)
  g.clip()
  const s = Math.max((W - 2 * p) / img.width, (H - 2 * p) / img.height)
  g.drawImage(img, p + (W - 2 * p - img.width * s) / 2, p + (H - 2 * p - img.height * s) * 0.2, img.width * s, img.height * s)
  grd = g.createLinearGradient(0, 0, W, H)
  ;['rgba(255,61,139,.22)', 'rgba(255,204,61,.18)', 'rgba(61,255,178,.18)', 'rgba(61,184,255,.22)', 'rgba(179,61,255,.22)'].forEach((col, i) => grd.addColorStop(i / 4, col))
  g.globalCompositeOperation = 'overlay'
  g.fillStyle = grd
  g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'source-over'
  const fade = g.createLinearGradient(0, H - 420, 0, H)
  fade.addColorStop(0, 'rgba(5,8,25,0)')
  fade.addColorStop(1, 'rgba(5,8,25,.88)')
  g.fillStyle = fade
  g.fillRect(0, H - 420, W, 420)
  g.restore()
  g.textAlign = 'center'
  const tg = g.createLinearGradient(200, 0, 880, 0)
  ;['#ffffff', '#ffd6f0', '#c9f3ff', '#fff7c2', '#e1c9ff', '#ffffff'].forEach((col, i) => tg.addColorStop(i / 5, col))
  g.fillStyle = tg
  g.font = '900 130px Inter, system-ui, sans-serif'
  g.fillText('M A X I', W / 2, H - 210)
  g.fillStyle = '#e9ecff'
  g.font = '800 34px Inter, sans-serif'
  g.fillText('L I M I T E D   E D I T I O N   ·   1 / 1', W / 2, H - 145)
  g.fillStyle = '#ffe27a'
  g.font = '44px sans-serif'
  g.fillText('★ ★ ★ ★ ★', W / 2, H - 80)
  return new Promise((res) => c.toBlob(res, 'image/png'))
}

function Card() {
  return (
    <div className="hc-card">
      <div className="hc-face hc-front">
        <div className="hc-front-in">
          <img src={ART} alt="Maxi" draggable={false} />
          <div className="hc-rainbow" />
          <div className="hc-glitter" />
          <div className="hc-shine" />
          <div className="hc-glare" />
          <div className="hc-badge">1 / 1</div>
          <div className="hc-title">
            <div className="hc-name">MAXI</div>
            <div className="hc-sub">LIMITED EDITION</div>
            <div className="hc-stars">★★★★★</div>
          </div>
        </div>
      </div>
      <div className="hc-face hc-back">
        <div className="hc-back-logo">
          <span>MAXI</span>
        </div>
      </div>
    </div>
  )
}

export default function CardDoor({ door }) {
  const music = useMusic()
  const [phase, setPhase] = useState('activate') // activate → pack → opening → card → video
  const [tear, setTear] = useState({ p: 0, y: 0.16, l: 0, r: 0 })
  const [banner, setBanner] = useState(false)
  const [saving, setSaving] = useState(false)
  const [hasVideo, setHasVideo] = useState(true)
  const [spin, setSpin] = useState({ x: 0, y: 0 })
  const sceneRef = useRef(null)
  const drag = useRef(null)
  const cardDrag = useRef(null)
  const sensorTilt = useRef({ x: 0, y: 0 })
  const userSpin = useRef({ x: 0, y: 0, vx: 0, vy: 0, active: false })
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const videoRef = useRef(null)

  const setVars = useCallback((rx, ry) => {
    const el = sceneRef.current
    if (!el) return
    const nx = (((ry % 360) + 540) % 360) - 180
    el.style.setProperty('--mx', `${50 + nx * 1.6}%`)
    el.style.setProperty('--my', `${50 - rx * 2.4}%`)
    el.style.setProperty('--gx', `${50 + Math.max(-45, Math.min(45, nx)) * 1.3}%`)
    el.style.setProperty('--gy', `${40 - rx * 2}%`)
    el.style.setProperty('--ang', `${115 + nx * 0.6}deg`)
  }, [])

  useEffect(() => {
    if (phase === 'activate' || phase === 'video') return undefined
    let base = null
    const onOri = (e) => {
      if (e.beta == null) return
      if (!base) base = { b: e.beta, g: e.gamma }
      sensorTilt.current = { x: Math.max(-28, Math.min(28, -(e.beta - base.b))), y: Math.max(-35, Math.min(35, (e.gamma - base.g) * 1.2)) }
    }
    window.addEventListener('deviceorientation', onOri)
    let raf
    let t = 0
    const loop = () => {
      t += 0.016
      const u = userSpin.current
      if (!u.active) {
        u.y += u.vy
        u.x += u.vx
        u.vy *= 0.95
        u.vx *= 0.95
        const target = Math.round(u.y / 360) * 360
        u.y += (target - u.y) * 0.035
        u.x += (0 - u.x) * 0.06
      }
      const idle = base ? { x: 0, y: 0 } : { x: Math.sin(t * 0.9) * 7, y: Math.cos(t * 0.7) * 12 }
      const rx = u.x + sensorTilt.current.x + idle.x
      const ry = u.y + sensorTilt.current.y + idle.y
      setSpin({ x: rx, y: ry })
      setVars(rx, ry)
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('deviceorientation', onOri)
    }
  }, [phase, setVars])

  const activate = async () => {
    unlockAudio()
    unlockSounds()
    music.play()
    sfx.click()
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') await DeviceOrientationEvent.requestPermission()
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') await DeviceMotionEvent.requestPermission()
    } catch {
      /* ohne Sensor geht's auch */
    }
    navigator.vibrate?.(30)
    setPhase('pack')
    sfx.rustle()
  }

  const open = useCallback(() => {
    if (phaseRef.current !== 'pack') return
    setPhase('opening')
    playSound('rip')
    setTimeout(() => playSound('boom'), 250)
    navigator.vibrate?.([60, 40, 160])
    setTimeout(() => {
      userSpin.current = { x: 0, y: -1080, vx: 0, vy: 0, active: false } // Karte wirbelt heraus
      setPhase('card')
      playSound('whoosh')
      setTimeout(() => playSound('sparkle'), 700)
      setTimeout(() => {
        setBanner(true)
        sfx.reveal()
        const colors = ['#ffffff', '#ff3d8b', '#ffcc3d', '#3dffb2', '#3db8ff', '#b33dff']
        confetti({ particleCount: 150, spread: 110, origin: { y: 0.45 }, colors, shapes: ['star', 'circle'] })
        setTimeout(() => confetti({ particleCount: 90, spread: 160, startVelocity: 28, origin: { y: 0.35 }, colors, shapes: ['star'] }), 450)
      }, 1500)
      setTimeout(() => setBanner(false), 7500)
    }, 1300)
  }, [])

  // Aufreißen: irgendwo aufs Pack, dann quer ziehen
  const onPackDown = (e) => {
    if (phaseRef.current !== 'pack') return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const rect = e.currentTarget.getBoundingClientRect()
    const fx = (e.clientX - rect.left) / rect.width
    drag.current = { minX: e.clientX, maxX: e.clientX, rect }
    setTear({ p: 0, y: Math.max(0.1, Math.min(0.9, (e.clientY - rect.top) / rect.height)), l: fx, r: fx })
    playSound('foil')
  }
  const onPackMove = (e) => {
    const d = drag.current
    if (!d || phaseRef.current !== 'pack') return
    d.minX = Math.min(d.minX, e.clientX)
    d.maxX = Math.max(d.maxX, e.clientX)
    const p = Math.min(1, (d.maxX - d.minX) / (d.rect.width * 0.7))
    setTear((tr) => ({ ...tr, p, l: (d.minX - d.rect.left) / d.rect.width, r: (d.maxX - d.rect.left) / d.rect.width }))
    navigator.vibrate?.(5)
    if (Math.random() < 0.18) playSound('foil', 0.8)
    if (p >= 1) {
      drag.current = null
      open()
    }
  }
  const onPackUp = () => {
    if (!drag.current) return
    drag.current = null
    setTear((tr) => (tr.p < 1 ? { ...tr, p: 0, l: 0, r: 0 } : tr))
  }

  const onCardDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    cardDrag.current = { x: e.clientX, y: e.clientY, t: performance.now() }
    userSpin.current.active = true
  }
  const onCardMove = (e) => {
    const d = cardDrag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const dt = Math.max(8, performance.now() - d.t)
    const u = userSpin.current
    u.y += dx * 0.7
    u.x = Math.max(-40, Math.min(40, u.x - dy * 0.4))
    u.vy = ((dx * 0.7) / dt) * 16
    u.vx = 0
    cardDrag.current = { x: e.clientX, y: e.clientY, t: performance.now() }
  }
  const onCardUp = () => {
    cardDrag.current = null
    userSpin.current.active = false
  }

  const save = async () => {
    setSaving(true)
    try {
      const blob = await renderCardPng()
      const file = new File([blob], 'maxi-limited-edition.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Maxi – Limited Edition' })
      else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'maxi-limited-edition.png'
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 3000)
      }
      sfx.sparkle()
    } catch {
      /* abgebrochen */
    }
    setSaving(false)
  }

  const fullscreen = () => {
    const v = videoRef.current
    if (!v) return
    music.pauseForMedia()
    v.play().catch(() => {})
    if (v.webkitEnterFullscreen) {
      try {
        v.webkitEnterFullscreen()
        return
      } catch {
        /* weiter */
      }
    }
    v.requestFullscreen?.().catch?.(() => {})
  }

  const packPart = (top) => (
    <motion.div
      className="bp-body"
      style={top ? { clipPath: `inset(0 0 ${100 - tear.y * 100}% 0)`, transformOrigin: `${tear.l * 100}% ${tear.y * 100}%` } : { clipPath: `inset(${tear.y * 100}% 0 0 0)` }}
      animate={phase === 'opening' ? (top ? { y: -340, x: 170, rotate: 60, opacity: 0 } : { y: 30 }) : top ? { rotate: -tear.p * 7, y: -tear.p * 4 } : { y: 0 }}
      transition={phase === 'opening' ? { duration: 0.9, ease: 'easeOut' } : { duration: 0.05 }}
    >
      <div className="bp-foil" />
      <div className="bp-wrinkle" />
      <div className="bp-shine" />
      <div className={`bp-crimp ${top ? 'top-0' : 'bottom-0'}`} />
    </motion.div>
  )

  return (
    <DoorLayout door={door}>
      <style>{CSS}</style>
      <div className="mx-auto w-full max-w-[420px]">
        <h1 className="text-center font-hand text-[38px] font-bold leading-none text-ink">{phase === 'video' ? 'Montagsmotivation 💪' : 'Limited Edition ✨'}</h1>

        {phase !== 'video' && (
          <div ref={sceneRef} className="hc-scene relative mt-4 flex min-h-[580px] flex-col items-center justify-center overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_50%_35%,#2c3458,#0b0e1c_75%)] px-3 py-6 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
            <motion.div className="pointer-events-none absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2" style={{ background: 'repeating-conic-gradient(rgba(170,200,255,.12) 0 6deg, transparent 6deg 18deg)', WebkitMaskImage: 'radial-gradient(circle, #000 12%, transparent 58%)', maskImage: 'radial-gradient(circle, #000 12%, transparent 58%)' }} animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} />

            {phase === 'activate' && (
              <div className="relative flex flex-col items-center gap-4 text-center text-white">
                <motion.div animate={{ rotateY: [-30, 30, -30], rotateZ: [-6, 6, -6], y: [0, -10, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} style={{ transformStyle: 'preserve-3d' }}>
                  <div className="hc-card" style={{ width: 112 }}>
                    <div className="hc-face hc-back" style={{ transform: 'none' }}>
                      <div className="hc-back-logo">
                        <span style={{ fontSize: 11 }}>MAXI</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
                <p className="font-hand text-[32px] font-bold leading-tight">Heute gibt’s was zum Sammeln …</p>
                <p className="max-w-[290px] text-[13px] font-semibold text-white/75">Ton an 🔊 und erlaub gleich die Bewegung – dann glänzt alles, wenn du dein Handy neigst.</p>
                <motion.button type="button" onClick={activate} whileTap={{ scale: 0.94 }} animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.3, repeat: Infinity }} className="btn-accent !text-[23px]">
                  Aktivieren &amp; loslegen
                </motion.button>
              </div>
            )}

            <AnimatePresence>
              {(phase === 'pack' || phase === 'opening') && (
                <motion.div key="pack" className="relative flex flex-col items-center" initial={{ y: -320, rotate: -25, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: 520, rotate: 10, opacity: 0, transition: { duration: 0.6, ease: 'easeIn' } }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}>
                  <div style={{ transform: `rotateX(${spin.x * 0.6}deg) rotateY(${spin.y * 0.6}deg)`, transformStyle: 'preserve-3d' }}>
                    <motion.div className="bp" animate={phase === 'opening' ? { scale: [1, 1.1, 1.04] } : { y: [0, -8, 0] }} transition={phase === 'opening' ? { duration: 0.45 } : { duration: 2.4, repeat: Infinity }} onPointerDown={onPackDown} onPointerMove={onPackMove} onPointerUp={onPackUp} onPointerCancel={onPackUp}>
                      {packPart(false)}
                      {packPart(true)}
                      <div className="pointer-events-none absolute inset-x-0 top-[24%] flex flex-col items-center text-center text-white" style={{ opacity: phase === 'opening' ? 0 : 1, transition: 'opacity .3s' }}>
                        <span className="rounded-full bg-white/90 px-3 py-0.5 text-[10px] font-extrabold tracking-[.25em] text-[#1c1c2e]">LIMITED EDITION</span>
                        <span className="mt-4 text-[48px] font-black leading-none tracking-[.08em] drop-shadow-[0_3px_0_rgba(0,0,0,.35)]">MAXI</span>
                        <span className="mt-1.5 text-[11px] font-extrabold tracking-[.3em] text-white/85">SAMMELKARTE</span>
                        <span className="mt-8 text-[22px] tracking-[6px] text-[#ffe27a] drop-shadow-[0_0_8px_rgba(255,220,120,.9)]">★★★★★</span>
                        <span className="mt-6 text-[10px] font-bold tracking-wider text-white/75">1 KARTE · SELTENHEIT 1/1</span>
                      </div>
                      {tear.p > 0 && phase === 'pack' && <div className="pointer-events-none absolute h-[3px] rounded-full bg-[#fff6d0] shadow-[0_0_14px_5px_rgba(255,230,150,.95)]" style={{ top: `${tear.y * 100}%`, left: `${tear.l * 100}%`, width: `${Math.max(2, (tear.r - tear.l) * 100)}%` }} />}
                      {phase === 'opening' && <motion.div className="pointer-events-none absolute inset-x-[-30%] h-40 rounded-full bg-white blur-2xl" style={{ top: `calc(${tear.y * 100}% - 80px)` }} initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: [0, 1, 0.8], scale: [0.3, 1.6, 1.4] }} transition={{ duration: 1 }} />}
                    </motion.div>
                  </div>
                  {phase === 'pack' && (
                    <div className="mt-5 flex flex-col items-center gap-1 text-white">
                      <motion.span className="text-[26px]" animate={{ x: [-60, 60, -60] }} transition={{ duration: 1.6, repeat: Infinity }}>
                        👆
                      </motion.span>
                      <p className="font-hand text-[27px] font-bold leading-none">Zieh einmal quer drüber!</p>
                      <p className="text-[12px] font-semibold text-white/60">egal wo – mit dem Finger einfach durchschneiden</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {phase === 'opening' &&
              [...Array(26)].map((_, i) => {
                const a = (i / 26) * Math.PI * 2
                const d = 140 + (i % 5) * 40
                return (
                  <motion.span key={i} className="pointer-events-none absolute left-1/2 top-[40%] z-10 h-3 w-2 rounded-[2px]" style={{ background: ['#ff3d8b', '#ffcc3d', '#3dffb2', '#3db8ff', '#b33dff', '#ffffff'][i % 6], boxShadow: '0 0 8px rgba(255,255,255,.8)' }} initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d + 120, rotate: 720, opacity: 0 }} transition={{ duration: 1.3, ease: 'easeOut', delay: 0.15 }} />
                )
              })}
            {phase === 'opening' && <motion.div className="pointer-events-none absolute inset-0 z-20 bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 0] }} transition={{ duration: 1.3, times: [0, 0.6, 0.75, 1] }} />}

            {phase === 'card' && (
              <motion.div className="relative flex flex-col items-center" initial={{ y: 300, scale: 0.2, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 12 }}>
                <motion.div className="pointer-events-none absolute left-1/2 top-[42%] h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'conic-gradient(from 0deg, rgba(255,61,139,.35), rgba(255,204,61,.35), rgba(61,255,178,.35), rgba(61,184,255,.35), rgba(179,61,255,.35), rgba(255,61,139,.35))', filter: 'blur(40px)' }} animate={{ rotate: 360, scale: [0.9, 1.08, 0.9] }} transition={{ rotate: { duration: 8, repeat: Infinity, ease: 'linear' }, scale: { duration: 3, repeat: Infinity } }} />
                <div className="relative touch-none" onPointerDown={onCardDown} onPointerMove={onCardMove} onPointerUp={onCardUp} onPointerCancel={onCardUp} style={{ transform: `rotateX(${spin.x}deg) rotateY(${spin.y}deg)`, transformStyle: 'preserve-3d', willChange: 'transform' }}>
                  <Card />
                </div>
                <p className="mt-4 text-center text-[12px] font-semibold text-white/70">Neig dein Handy oder dreh die Karte mit dem Finger ↻</p>
              </motion.div>
            )}

            <AnimatePresence>
              {banner && (
                <motion.div key="banner" initial={{ y: -40, opacity: 0, scale: 0.85 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -40, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }} className="pointer-events-none absolute inset-x-3 top-3 z-10 rounded-2xl border border-white/40 bg-[#0b0e1c]/80 px-3 py-2 text-center text-white backdrop-blur">
                  <div className="text-[11px] font-extrabold uppercase tracking-[.25em] text-[#ffe27a]">★ Ultra selten ★</div>
                  <div className="font-hand text-[22px] font-bold leading-tight">Du hast die erste exklusive Limited-Edition-Sammelkarte von Maxi gezogen!</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {phase === 'card' && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.2 }} className="mt-3 space-y-2">
            <button type="button" onClick={save} disabled={saving} className="btn-accent w-full gap-2 !text-[20px]">
              <Download className="h-5 w-5" /> {saving ? 'Wird erstellt …' : 'Karte als Bild speichern'}
            </button>
            <button type="button" onClick={() => setPhase('video')} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-[var(--paper)] py-3 text-[17px] font-extrabold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
              Weiter <ArrowRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}

        {phase === 'video' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            <div className="relative overflow-hidden rounded-[22px] border-2 border-ink bg-black shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
              {hasVideo ? (
                <video ref={videoRef} src={VIDEO} controls playsInline preload="metadata" className="block w-full" onPlay={() => music.pauseForMedia()} onPause={() => music.resumeFromMedia()} onEnded={() => music.resumeFromMedia()} onError={() => setHasVideo(false)} />
              ) : (
                <div className="grid aspect-[9/12] place-items-center p-6 text-center font-hand text-[24px] text-white/80">Das Video kommt gleich … 🎬</div>
              )}
            </div>
            {hasVideo && (
              <button type="button" onClick={fullscreen} className="btn-accent mt-3 w-full gap-2 !text-[18px]">
                <Maximize className="h-5 w-5" /> Im Vollbild anschauen
              </button>
            )}
            <button type="button" onClick={() => setPhase('card')} className="mt-3 w-full text-center text-[13px] font-bold text-ink/70 underline underline-offset-2">
              ← nochmal zur Karte
            </button>
          </motion.div>
        )}
      </div>
    </DoorLayout>
  )
}
