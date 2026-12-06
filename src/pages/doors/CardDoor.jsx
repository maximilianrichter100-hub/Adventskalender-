import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Download, Maximize, Sparkles } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { sfx, unlockAudio } from './sfx'
import { playSound, unlockSounds } from './sounds'

const ART = './media/photos/card-maxi.jpg'
const VIDEO = './media/day7.mp4'
const ATTACKS = [
  { cost: '⚡⚡', name: 'Bizeps-Flex', dmg: '120', text: 'Lässt jedes Herz schneller schlagen. Nicht abwehrbar.' },
  { cost: '✈️❤️', name: 'Flug nach NY', dmg: '∞', text: 'Am 25.12. steht er vor deiner Tür. Garantierter Volltreffer.' },
]
const STATS = [
  ['CHA', 99],
  ['KUS', 99],
  ['HUM', 97],
  ['TAN', 12],
]

const CSS = `
.tc-scene{perspective:1100px}
.tc-card{position:relative;width:min(78vw,300px);aspect-ratio:63/88;border-radius:18px;transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .12s ease-out;will-change:transform}
.tc-face{position:absolute;inset:0;border-radius:18px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.tc-front{background:linear-gradient(145deg,#f7d774,#d9a93b 30%,#fff1b8 50%,#c8902a 70%,#f7d774);padding:9px;box-shadow:0 18px 40px rgba(0,0,0,.45),0 0 0 2px #7a5512 inset}
.tc-inner{position:relative;height:100%;border-radius:11px;background:linear-gradient(180deg,#ffe9a8,#f6c66a 40%,#e9a94d);overflow:hidden;display:flex;flex-direction:column;padding:8px 9px 7px}
.tc-top{display:flex;align-items:baseline;justify-content:space-between;color:#3a2405}
.tc-name{font:900 22px/1 'Inter',system-ui;letter-spacing:.02em}
.tc-sub{font:800 8.5px/1 'Inter';letter-spacing:.14em;text-transform:uppercase;opacity:.7}
.tc-hp{font:900 17px/1 'Inter';color:#b3261e}
.tc-hp small{font-size:9px;margin-right:2px}
.tc-art{position:relative;margin-top:5px;height:47%;border-radius:6px;border:3px solid #fff4cf;box-shadow:0 0 0 2px #a0721f,0 4px 10px rgba(0,0,0,.25);overflow:hidden;background:#89b4d6}
.tc-art img{width:100%;height:100%;object-fit:cover;object-position:50% 18%}
.tc-strip{margin:5px 2px 0;padding:2px 6px;border-radius:999px;background:linear-gradient(90deg,#c8902a,#fff1b8,#c8902a);font:800 8px/1.4 'Inter';color:#4a2e06;text-align:center;letter-spacing:.04em}
.tc-atk{display:flex;flex-direction:column;gap:5px;margin-top:6px;color:#2b1a04}
.tc-atk-row{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:5px}
.tc-atk-cost{font-size:12px}
.tc-atk-name{font:900 12.5px/1.1 'Inter'}
.tc-atk-dmg{font:900 16px/1 'Inter'}
.tc-atk-text{grid-column:1/-1;font:600 8.5px/1.25 'Inter';opacity:.85}
.tc-stats{margin-top:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding-top:6px;border-top:1.5px solid rgba(90,55,5,.35)}
.tc-stat{text-align:center;color:#3a2405}
.tc-stat b{display:block;font:900 14px/1 'Inter'}
.tc-stat span{font:800 7.5px/1 'Inter';letter-spacing:.1em;opacity:.7}
.tc-foot{display:flex;justify-content:space-between;margin-top:5px;font:800 7.5px/1 'Inter';color:#5a3a0a;letter-spacing:.06em}
/* Holo-Effekte, bewegen sich mit der Neigung */
.tc-holo{position:absolute;inset:0;border-radius:18px;pointer-events:none;mix-blend-mode:color-dodge;opacity:.2;
  background:repeating-linear-gradient(115deg,#ff7aa2 0%,#ffd36b 7%,#8affc1 14%,#7ab8ff 21%,#d38aff 28%,#ff7aa2 35%);
  background-size:300% 300%;background-position:var(--mx,50%) var(--my,50%);filter:saturate(1.3)}
.tc-sparkle{position:absolute;inset:0;border-radius:18px;pointer-events:none;mix-blend-mode:screen;opacity:.45;
  background-image:radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 20%,#fff,transparent),radial-gradient(1px 1px at 40% 70%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 60%,#fff,transparent),radial-gradient(1px 1px at 55% 45%,#fff,transparent),radial-gradient(1.5px 1.5px at 12% 82%,#fff,transparent);
  background-size:60px 60px;background-position:calc(var(--mx,50%) * .6) calc(var(--my,50%) * .6)}
.tc-glare{position:absolute;inset:0;border-radius:18px;pointer-events:none;mix-blend-mode:soft-light;
  background:radial-gradient(farthest-corner circle at var(--gx,50%) var(--gy,30%),rgba(255,255,255,.85) 0%,rgba(255,255,255,.2) 25%,rgba(0,0,0,.18) 90%)}
.tc-shine{position:absolute;inset:0;border-radius:18px;pointer-events:none;mix-blend-mode:screen;opacity:.55;
  background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) calc(var(--mx,50%) - 10%),transparent calc(var(--mx,50%) + 8%))}
.tc-back{transform:rotateY(180deg);background:radial-gradient(circle at 50% 45%,#4366c6,#1c2a5e 70%);border:9px solid #f3d27a;display:grid;place-items:center}
.tc-back-logo{width:62%;aspect-ratio:1;border-radius:50%;background:conic-gradient(from 0deg,#ff7aa2,#ffd36b,#8affc1,#7ab8ff,#d38aff,#ff7aa2);display:grid;place-items:center;box-shadow:0 0 30px rgba(255,255,255,.4)}
.tc-back-logo span{width:78%;aspect-ratio:1;border-radius:50%;background:#1c2a5e;display:grid;place-items:center;color:#fff;font:900 22px/1 'Inter';letter-spacing:.06em}
/* Booster-Pack */
.tp{position:relative;width:min(70vw,250px);aspect-ratio:5/8;transform-style:preserve-3d}
.tp-body{position:absolute;inset:0;border-radius:10px 10px 14px 14px;overflow:hidden;
  background:linear-gradient(160deg,#1c2a5e,#4366c6 45%,#c8263a 100%);box-shadow:0 20px 45px rgba(0,0,0,.5)}
.tp-foil{position:absolute;inset:0;mix-blend-mode:color-dodge;opacity:.22;background:repeating-linear-gradient(120deg,#ff7aa2 0,#ffd36b 6%,#8affc1 12%,#7ab8ff 18%,#ff7aa2 24%);background-size:250% 250%;background-position:var(--mx,50%) var(--my,50%)}
.tp-crimp{position:absolute;left:0;right:0;height:16px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 4px,rgba(0,0,0,.15) 4px 8px)}
.tp-top{position:absolute;left:0;right:0;top:0;height:16%;border-radius:10px 10px 0 0;overflow:hidden;
  background:linear-gradient(160deg,#1c2a5e,#3653a8);transform-origin:0% 100%}
`

/** Karte als Bild zum Speichern (Canvas) */
async function renderCardPng() {
  const W = 1080
  const H = 1508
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
  ;['#f7d774', '#d9a93b', '#fff1b8', '#c8902a', '#f7d774'].forEach((col, i) => grd.addColorStop(i / 4, col))
  g.fillStyle = grd
  rr(0, 0, W, H, 60)
  g.fill()
  grd = g.createLinearGradient(0, 0, 0, H)
  grd.addColorStop(0, '#ffe9a8')
  grd.addColorStop(0.45, '#f6c66a')
  grd.addColorStop(1, '#e9a94d')
  g.fillStyle = grd
  rr(34, 34, W - 68, H - 68, 38)
  g.fill()
  // Regenbogen-Schimmer
  const holo = g.createLinearGradient(0, 0, W, H)
  ;['rgba(255,122,162,.18)', 'rgba(255,211,107,.18)', 'rgba(138,255,193,.18)', 'rgba(122,184,255,.18)', 'rgba(211,138,255,.18)'].forEach((col, i) => holo.addColorStop(i / 4, col))
  g.fillStyle = holo
  rr(34, 34, W - 68, H - 68, 38)
  g.fill()
  g.fillStyle = '#3a2405'
  g.font = '900 78px Inter, system-ui, sans-serif'
  g.fillText('MAXI', 74, 150)
  g.font = '800 26px Inter, sans-serif'
  g.globalAlpha = 0.7
  g.fillText('LIMITED EDITION · NR. 1 / 1', 76, 192)
  g.globalAlpha = 1
  g.fillStyle = '#b3261e'
  g.font = '900 64px Inter, sans-serif'
  g.textAlign = 'right'
  g.fillText('999 KP', W - 74, 150)
  g.textAlign = 'left'
  // Bild
  const img = await new Promise((res, rej) => {
    const i = new Image()
    i.onload = () => res(i)
    i.onerror = rej
    i.src = ART
  })
  const ax = 74
  const ay = 220
  const aw = W - 148
  const ah = 640
  g.save()
  rr(ax, ay, aw, ah, 20)
  g.clip()
  const s = Math.max(aw / img.width, ah / img.height)
  const iw = img.width * s
  const ih = img.height * s
  g.drawImage(img, ax + (aw - iw) / 2, ay + (ah - ih) * 0.18, iw, ih)
  g.restore()
  g.lineWidth = 10
  g.strokeStyle = '#fff4cf'
  rr(ax, ay, aw, ah, 20)
  g.stroke()
  // Band
  g.fillStyle = '#c8902a'
  rr(110, 885, W - 220, 46, 23)
  g.fill()
  g.fillStyle = '#4a2e06'
  g.font = '800 26px Inter, sans-serif'
  g.textAlign = 'center'
  g.fillText('Typ: Charmeur ⚡ · Größe: genau richtig · Fundort: Deutschland', W / 2, 917)
  g.textAlign = 'left'
  let y = 1000
  for (const a of ATTACKS) {
    g.fillStyle = '#2b1a04'
    g.font = '900 44px Inter, sans-serif'
    g.fillText(`${a.cost}  ${a.name}`, 74, y)
    g.textAlign = 'right'
    g.fillText(a.dmg, W - 74, y)
    g.textAlign = 'left'
    g.font = '600 28px Inter, sans-serif'
    g.globalAlpha = 0.85
    g.fillText(a.text, 74, y + 44)
    g.globalAlpha = 1
    y += 130
  }
  g.strokeStyle = 'rgba(90,55,5,.35)'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(74, 1270)
  g.lineTo(W - 74, 1270)
  g.stroke()
  STATS.forEach(([k, v], i) => {
    const x = 74 + ((W - 148) / 4) * (i + 0.5)
    g.textAlign = 'center'
    g.fillStyle = '#3a2405'
    g.font = '900 60px Inter, sans-serif'
    g.fillText(String(v), x, 1345)
    g.font = '800 24px Inter, sans-serif'
    g.fillText(k, x, 1380)
  })
  g.textAlign = 'left'
  g.font = '800 24px Inter, sans-serif'
  g.fillStyle = '#5a3a0a'
  g.fillText('★ 1/1 · ADVENT 2026', 74, 1445)
  g.textAlign = 'right'
  g.fillText('NUR FÜR ANGELINA', W - 74, 1445)
  return new Promise((res) => c.toBlob(res, 'image/png'))
}

function CardFace() {
  return (
    <>
      <div className="tc-face tc-front">
        <div className="tc-inner">
          <div className="tc-top">
            <div>
              <div className="tc-name">MAXI</div>
              <div className="tc-sub">Limited Edition · Nr. 1/1</div>
            </div>
            <div className="tc-hp">
              <small>KP</small>999
            </div>
          </div>
          <div className="tc-art">
            <img src={ART} alt="Maxi" draggable={false} />
          </div>
          <div className="tc-strip">Typ: Charmeur ⚡ · Größe: genau richtig · Fundort: Deutschland</div>
          <div className="tc-atk">
            {ATTACKS.map((a) => (
              <div key={a.name} className="tc-atk-row">
                <span className="tc-atk-cost">{a.cost}</span>
                <span className="tc-atk-name">{a.name}</span>
                <span className="tc-atk-dmg">{a.dmg}</span>
                <span className="tc-atk-text">{a.text}</span>
              </div>
            ))}
          </div>
          <div className="tc-stats">
            {STATS.map(([k, v]) => (
              <div key={k} className="tc-stat">
                <b>{v}</b>
                <span>{k}</span>
              </div>
            ))}
          </div>
          <div className="tc-foot">
            <span>★ 1/1 · ADVENT 2026</span>
            <span>NUR FÜR ANGELINA</span>
          </div>
        </div>
        <div className="tc-holo" />
        <div className="tc-sparkle" />
        <div className="tc-glare" />
        <div className="tc-shine" />
      </div>
      <div className="tc-face tc-back">
        <div className="tc-back-logo">
          <span>MAXI</span>
        </div>
      </div>
    </>
  )
}

export default function CardDoor({ door }) {
  const music = useMusic()
  const [phase, setPhase] = useState('activate') // activate → pack → opening → card
  const [tear, setTear] = useState(0)
  const [flip, setFlip] = useState(180)
  const [banner, setBanner] = useState(false)
  const [saving, setSaving] = useState(false)
  const [hasVideo, setHasVideo] = useState(true)
  const sceneRef = useRef(null)
  const tilt = useRef({ rx: 0, ry: 0 })
  const dragRef = useRef(null)
  const videoRef = useRef(null)

  // Neigung → CSS-Variablen (Karte + Pack schimmern)
  const applyTilt = useCallback((rx, ry) => {
    tilt.current = { rx, ry }
    const el = sceneRef.current
    if (!el) return
    const mx = 50 + ry * 2.2
    const my = 50 - rx * 2.2
    el.style.setProperty('--rx', `${rx}deg`)
    el.style.setProperty('--ry', `${ry}deg`)
    el.style.setProperty('--mx', `${mx}%`)
    el.style.setProperty('--my', `${my}%`)
    el.style.setProperty('--gx', `${50 + ry * 3}%`)
    el.style.setProperty('--gy', `${40 - rx * 3}%`)
  }, [])

  useEffect(() => {
    if (phase === 'activate') return undefined
    let base = null
    const onOri = (e) => {
      if (e.beta == null) return
      if (!base) base = { b: e.beta, g: e.gamma }
      const rx = Math.max(-22, Math.min(22, -(e.beta - base.b) * 0.8))
      const ry = Math.max(-25, Math.min(25, (e.gamma - base.g) * 0.9))
      applyTilt(rx, ry)
    }
    window.addEventListener('deviceorientation', onOri)
    // ohne Sensor: sanftes Schweben
    let t = 0
    const idle = setInterval(() => {
      if (base) return
      t += 0.05
      applyTilt(Math.sin(t) * 6, Math.cos(t * 0.8) * 10)
    }, 50)
    return () => {
      window.removeEventListener('deviceorientation', onOri)
      clearInterval(idle)
    }
  }, [phase, applyTilt])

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
    setPhase('pack')
    sfx.rustle()
  }

  const open = useCallback(() => {
    if (phase !== 'pack') return
    setPhase('opening')
    setTear(1)
    playSound('boom')
    navigator.vibrate?.([40, 50, 120])
    setTimeout(() => {
      setPhase('card')
      playSound('sparkle')
      setTimeout(() => setFlip(0), 300) // Karte dreht sich um
      setTimeout(() => {
        setBanner(true)
        setTimeout(() => setBanner(false), 6500)
        sfx.reveal()
        const colors = ['#f7d774', '#fff1b8', '#ff7aa2', '#7ab8ff', '#8affc1']
        confetti({ particleCount: 140, spread: 100, origin: { y: 0.4 }, colors, shapes: ['star', 'circle'] })
        setTimeout(() => confetti({ particleCount: 80, spread: 140, startVelocity: 25, origin: { y: 0.35 }, colors, shapes: ['star'] }), 450)
      }, 1300)
    }, 1100)
  }, [phase])

  // Aufreißen: Finger über die Kante ziehen
  const onPackDown = (e) => {
    if (phase !== 'pack') return
    dragRef.current = { x: e.clientX, w: e.currentTarget.getBoundingClientRect().width }
    playSound('rumble', 0.6)
  }
  const onPackMove = (e) => {
    if (!dragRef.current || phase !== 'pack') return
    const p = Math.max(0, Math.min(1, Math.abs(e.clientX - dragRef.current.x) / (dragRef.current.w * 0.8)))
    setTear(p)
    if (p > 0.92) {
      dragRef.current = null
      open()
    }
  }
  const onPackUp = () => {
    dragRef.current = null
    if (phase === 'pack' && tear < 0.92) setTear(0)
  }

  const save = async () => {
    setSaving(true)
    try {
      const blob = await renderCardPng()
      const file = new File([blob], 'maxi-sammelkarte.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Maxi – Limited Edition' })
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'maxi-sammelkarte.png'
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

  return (
    <DoorLayout door={door}>
      <style>{CSS}</style>
      <div className="mx-auto w-full max-w-[420px]">
        <h1 className="text-center font-hand text-[38px] font-bold leading-none text-ink">{phase === 'card' ? 'Deine Sammelkarte ✨' : 'Ein Booster-Pack für dich'}</h1>

        <div ref={sceneRef} className="tc-scene relative mt-4 flex min-h-[560px] flex-col items-center justify-center overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_50%_35%,#2c3458,#0f1222_75%)] px-3 py-6 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          {/* Lichtstrahlen hinten */}
          {phase !== 'activate' && (
            <motion.div className="pointer-events-none absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'repeating-conic-gradient(rgba(255,215,120,.16) 0 7deg, transparent 7deg 20deg)', WebkitMaskImage: 'radial-gradient(circle, #000 15%, transparent 60%)', maskImage: 'radial-gradient(circle, #000 15%, transparent 60%)' }} animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} />
          )}

          {phase === 'activate' && (
            <div className="relative flex flex-col items-center gap-4 text-center text-white">
              <motion.div className="text-[90px]" animate={{ rotate: [-8, 8, -8], y: [0, -10, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
                🃏
              </motion.div>
              <p className="font-hand text-[32px] font-bold leading-tight">Heute gibt’s was zum Sammeln …</p>
              <p className="max-w-[280px] text-[13px] font-semibold text-white/75">Ton an 🔊 und erlaub gleich die Bewegung – dann glänzt deine Karte, wenn du dein Handy neigst.</p>
              <motion.button type="button" onClick={activate} whileTap={{ scale: 0.94 }} animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.3, repeat: Infinity }} className="btn-accent !text-[23px]">
                📱 Aktivieren &amp; loslegen
              </motion.button>
            </div>
          )}

          {/* Booster-Pack */}
          <AnimatePresence>
            {(phase === 'pack' || phase === 'opening') && (
              <motion.div key="pack" className="relative flex flex-col items-center" initial={{ y: -300, rotate: -20, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: 500, opacity: 0, rotate: 8, transition: { duration: 0.7, ease: 'easeIn' } }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}>
                <motion.div className="tp touch-none select-none" style={{ transform: 'rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))' }} animate={phase === 'opening' ? { scale: [1, 1.08, 1] } : { y: [0, -8, 0] }} transition={phase === 'opening' ? { duration: 0.4 } : { duration: 2.4, repeat: Infinity }} onPointerDown={onPackDown} onPointerMove={onPackMove} onPointerUp={onPackUp} onPointerCancel={onPackUp}>
                  <div className="tp-body">
                    <div className="tp-foil" />
                    <div className="tp-crimp bottom-0" />
                    <div className="absolute inset-x-0 top-[22%] flex flex-col items-center text-center text-white">
                      <span className="rounded-full bg-[#f7d774] px-3 py-0.5 text-[10px] font-extrabold tracking-[.2em] text-[#4a2e06]">LIMITED EDITION</span>
                      <span className="mt-3 text-[44px] font-black leading-none tracking-tight drop-shadow-[0_3px_0_#1c2a5e]">MAXI</span>
                      <span className="mt-1 text-[11px] font-extrabold tracking-[.25em] text-white/80">SAMMELKARTEN</span>
                      <motion.span className="mt-5 text-[54px]" animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                        ⚡
                      </motion.span>
                      <span className="mt-4 text-[10px] font-bold text-white/70">1 Karte · Seltenheit: 1 von 1</span>
                    </div>
                  </div>
                  {/* Abreißstreifen */}
                  <motion.div className="tp-top" animate={phase === 'opening' ? { y: -260, x: 140, rotate: 55, opacity: 0 } : { rotate: -tear * 14 }} transition={phase === 'opening' ? { duration: 0.8, ease: 'easeOut' } : { duration: 0.05 }}>
                    <div className="tp-foil" />
                    <div className="tp-crimp top-0" />
                  </motion.div>
                  {/* Riss-Linie */}
                  <div className="pointer-events-none absolute left-0 top-[16%] h-[3px] bg-[#ffe9a8] shadow-[0_0_12px_4px_rgba(255,220,140,.9)]" style={{ width: `${tear * 100}%` }} />
                  {phase === 'opening' && <motion.div className="pointer-events-none absolute inset-x-0 top-[10%] h-24 rounded-full bg-[#fff6d0] blur-2xl" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 1, 0.6], scale: [0.4, 1.4, 1.2] }} transition={{ duration: 0.9 }} />}
                </motion.div>
                {phase === 'pack' && (
                  <div className="mt-5 flex flex-col items-center gap-2 text-white">
                    <div className="flex items-center gap-2">
                      <motion.span className="text-[28px]" animate={{ x: [-40, 40, -40] }} transition={{ duration: 1.6, repeat: Infinity }}>
                        👆
                      </motion.span>
                    </div>
                    <p className="font-hand text-[26px] font-bold leading-none">Zieh oben einmal quer drüber!</p>
                    <button type="button" onClick={open} className="text-[12px] font-bold text-white/60 underline underline-offset-2">
                      oder hier tippen zum Aufreißen
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Karte */}
          {phase === 'card' && (
            <motion.div className="relative flex flex-col items-center" initial={{ y: 260, scale: 0.4, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 110, damping: 13 }}>
              <motion.div animate={{ rotateY: flip }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformStyle: 'preserve-3d' }}>
                <div className="tc-card">
                  <CardFace />
                </div>
              </motion.div>
            </motion.div>
          )}

          <AnimatePresence>
            {banner && (
              <motion.div key="banner" initial={{ y: 40, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }} className="absolute inset-x-3 bottom-3 z-10 rounded-2xl border-2 border-[#f7d774] bg-[#141a33]/90 px-3 py-2 text-center text-white backdrop-blur">
                <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase tracking-[.2em] text-[#f7d774]">
                  <Sparkles className="h-3.5 w-3.5" /> Ultra selten <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="font-hand text-[24px] font-bold leading-tight">Du hast die erste exklusive Limited-Edition-Sammelkarte von Maxi gezogen!</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {phase === 'card' && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2 }} className="mt-3 space-y-3">
            <p className="text-center text-[13px] font-semibold text-ink/75">Neig dein Handy – die Karte glänzt und spiegelt wie eine echte Holo-Karte ✨</p>
            <button type="button" onClick={save} disabled={saving} className="btn-accent w-full gap-2 !text-[20px]">
              <Download className="h-5 w-5" /> {saving ? 'Wird erstellt …' : 'Karte als Bild speichern'}
            </button>

            <div className="pt-4">
              <h2 className="text-center font-hand text-[32px] font-bold leading-none text-ink">Und jetzt: Montagsmotivation 💪</h2>
              <div className="relative mt-3 overflow-hidden rounded-[22px] border-2 border-ink bg-black shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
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
            </div>
          </motion.div>
        )}
      </div>
    </DoorLayout>
  )
}
