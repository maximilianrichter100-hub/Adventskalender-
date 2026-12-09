import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Copy, ImageDown, Ticket, X, ChevronDown, Lock } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { sfx, unlockAudio } from './sfx'
import { playSound, unlockSounds } from './sounds'
import { isTestMode } from '../../lib/time'

/**
 * Türchen 10: Sticker-Glücksrad – 7 Drehs, 7 WhatsApp-Sticker (garantiert der Reihe nach).
 */
// Fest ausgewählt für Türchen 10 (in dieser Reihenfolge gewonnen).
// Noch NICHT verwendet (für später): s3 (große Augen), s4 (Daumen über Schulter), s8 (Katze)
const STICKERS = [1, 2, 5, 6, 7, 9, 10].map((n) => `./media/stickers/s${n}.png?v=2`)
const TOTAL = STICKERS.length
const N = 20
const STEP = 360 / N
const C = 200
const R = 172
const SEG = [
  ['#ff4d79', '#c81e5b'],
  ['#ffb627', '#e07a00'],
  ['#2ec4b6', '#13877d'],
  ['#7b5cff', '#4b2fd1'],
]
const KEY = isTestMode ? 'sticker-wheel-test' : 'sticker-wheel-v1'
const store = () => (isTestMode ? sessionStorage : localStorage)
const loadWon = () => {
  try {
    return Math.min(TOTAL, Math.max(0, parseInt(store().getItem(KEY) || '0', 10) || 0))
  } catch {
    return 0
  }
}
const saveWon = (n) => {
  try {
    store().setItem(KEY, String(n))
  } catch {
    /* egal */
  }
}
const blobOf = (src) => fetch(src).then((r) => r.blob())
const rad = (d) => (d * Math.PI) / 180
const pt = (r, a) => [C + r * Math.cos(rad(a)), C + r * Math.sin(rad(a))]

// Vektor-Icons für die Felder
const HEART = 'M0 6 C-9 -1 -7 -9 0 -5 C7 -9 9 -1 0 6 Z'
const STAR = 'M0 -9 L2.6 -2.8 L9 -2.8 L3.8 1.2 L5.8 7.6 L0 3.8 L-5.8 7.6 L-3.8 1.2 L-9 -2.8 L-2.6 -2.8 Z'
const SPARK = 'M0 -10 Q1.2 -1.2 10 0 Q1.2 1.2 0 10 Q-1.2 1.2 -10 0 Q-1.2 -1.2 0 -10 Z'
const ICONS = [STAR, HEART, SPARK, HEART]

function Wheel({ wheelRef, flapRef, state, winSeg }) {
  return (
    <svg viewBox="0 0 400 420" className={`sw-wheel block w-full touch-none select-none ${state}`}>
      <defs>
        <radialGradient id="sw-gold" cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.5" stopColor="#f6c445" />
          <stop offset="1" stopColor="#a8700f" />
        </radialGradient>
        <linearGradient id="sw-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9a6" />
          <stop offset="0.45" stopColor="#d89a1c" />
          <stop offset="0.55" stopColor="#f7d26a" />
          <stop offset="1" stopColor="#8a5a08" />
        </linearGradient>
        <radialGradient id="sw-hubm" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#d9dbe6" />
          <stop offset="1" stopColor="#7d8199" />
        </radialGradient>
        <radialGradient id="sw-shade" cx="50%" cy="50%" r="50%">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </radialGradient>
        {SEG.map(([a, b], k) => (
          <radialGradient key={k} id={`sw-s${k}`} cx="50%" cy="50%" r="50%">
            <stop offset="0.15" stopColor={b} />
            <stop offset="1" stopColor={a} />
          </radialGradient>
        ))}
        <filter id="sw-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ständer */}
      <path d="M200 250 L150 410 L250 410 Z" fill="#3a2a6b" stroke="#1b1236" strokeWidth="3" strokeLinejoin="round" />
      <rect x="110" y="400" width="180" height="16" rx="8" fill="url(#sw-rim)" stroke="#5c3b05" strokeWidth="2" />

      {/* Rahmen mit Lauflichtern */}
      <circle cx={C} cy={C} r={R + 22} fill="#2a1d55" stroke="#1b1236" strokeWidth="3" />
      <circle cx={C} cy={C} r={R + 15} fill="none" stroke="url(#sw-rim)" strokeWidth="9" />
      {Array.from({ length: 30 }).map((_, i) => {
        const [x, y] = pt(R + 15, i * 12 - 90)
        return <circle key={i} cx={x} cy={y} r="4.6" className={`sw-bulb ${i % 2 ? 'b2' : 'b1'}`} />
      })}

      {/* Drehendes Rad */}
      <g ref={wheelRef}>
        {Array.from({ length: N }).map((_, i) => {
          const a0 = i * STEP
          const a1 = a0 + STEP
          const [x0, y0] = pt(R, a0)
          const [x1, y1] = pt(R, a1)
          const mid = a0 + STEP / 2
          const [ix, iy] = pt(R - 38, mid)
          const [nx, ny] = pt(R - 78, mid)
          const [px, py] = pt(R - 6, a0)
          const seg = `M${C} ${C} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z`
          return (
            <g key={i}>
              <path d={seg} fill={`url(#sw-s${i % 4})`} stroke="#fff5d6" strokeWidth="1.6" />
              {winSeg === i && <path className="sw-winseg" d={seg} fill="#fff" />}
              <path d={ICONS[i % 4]} transform={`translate(${ix} ${iy}) rotate(${mid + 90}) scale(1.25)`} fill="#fff" opacity="0.95" />
              <text x={nx} y={ny} transform={`rotate(${mid + 90} ${nx} ${ny})`} textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="900" fill="#fff" fontFamily="system-ui, sans-serif" opacity="0.9">
                {i + 1}
              </text>
              <circle cx={px} cy={py} r="4" fill="url(#sw-gold)" stroke="#6b4508" strokeWidth="1" />
            </g>
          )
        })}
        <circle cx={C} cy={C} r={R} fill="url(#sw-shade)" pointerEvents="none" />
        <circle cx={C} cy={C} r="58" fill="none" stroke="#fff5d6" strokeWidth="2" opacity="0.6" />
      </g>

      {/* Nabe */}
      <circle cx={C} cy={C} r="44" fill="url(#sw-rim)" stroke="#5c3b05" strokeWidth="2.5" />
      <circle cx={C} cy={C} r="35" fill="url(#sw-hubm)" stroke="#6b6f88" strokeWidth="1.5" />
      <path d={HEART} transform={`translate(${C} ${C + 1}) scale(2.3)`} fill="#ff4d79" stroke="#a3123f" strokeWidth="0.8" filter="url(#sw-glow)" />

      {/* Zeiger (schwingt an den Stiften) */}
      <g ref={flapRef}>
        <path d={`M${C} ${C - R + 18} L${C - 17} ${C - R - 22} Q${C} ${C - R - 34} ${C + 17} ${C - R - 22} Z`} fill="#ff2e63" stroke="#1b1236" strokeWidth="3" strokeLinejoin="round" />
        <circle cx={C} cy={C - R - 18} r="7" fill="url(#sw-gold)" stroke="#1b1236" strokeWidth="2" />
      </g>
    </svg>
  )
}

export default function StickerWheelDoor({ door }) {
  const music = useMusic()
  const [won, setWon] = useState(loadWon)
  const [state, setState] = useState('idle') // idle | spinning | win
  const [winSeg, setWinSeg] = useState(null)
  const [popup, setPopup] = useState(null)
  const [isNew, setIsNew] = useState(false)
  const [guide, setGuide] = useState(false)
  const [toast, setToast] = useState('')
  const wheelRef = useRef(null)
  const flapRef = useRef(null)
  const angle = useRef(0)
  const flap = useRef({ a: 0, v: 0 })
  const raf = useRef(0)
  const busy = useRef(false)
  const drag = useRef(null)
  const wonRef = useRef(won)
  const stage = useAnimationControls()
  wonRef.current = won

  const draw = useCallback(() => {
    wheelRef.current?.setAttribute('transform', `rotate(${angle.current} ${C} ${C})`)
    flapRef.current?.setAttribute('transform', `rotate(${flap.current.a} ${C} ${C - R - 18})`)
  }, [])

  // Zeiger-Physik + langsames Leerlauf-Drehen
  useEffect(() => {
    let last = performance.now()
    const loop = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const f = flap.current
      f.v += (-f.a * 260 - f.v * 14) * dt
      f.a += f.v * dt
      if (!busy.current && !drag.current) angle.current += dt * 4
      draw()
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [draw])

  const slotOf = (th) => Math.floor((th + 90) / STEP)
  const kick = (dir) => {
    flap.current.a = -26 * dir
    flap.current.v = 0
  }

  const land = (target) => {
    setWinSeg(target)
    setState('win')
    sfx.success()
    playSound('boom')
    navigator.vibrate?.([50, 40, 140])
    stage.start({ scale: [1, 1.06, 1], transition: { duration: 0.5 } })
    setTimeout(() => {
      const idx = wonRef.current
      const next = idx + 1
      setWon(next)
      saveWon(next)
      setIsNew(true)
      setGuide(idx === 0)
      setPopup(idx)
      playSound('sparkle')
      const colors = ['#ff4d79', '#ffb627', '#2ec4b6', '#7b5cff', '#ffffff']
      const burst = (o, a) => confetti({ particleCount: 110, spread: 75, angle: a, startVelocity: 50, origin: o, colors, zIndex: 9999 })
      burst({ x: 0, y: 0.7 }, 60)
      burst({ x: 1, y: 0.7 }, 120)
      setTimeout(() => confetti({ particleCount: 140, spread: 160, origin: { x: 0.5, y: 0.3 }, colors, zIndex: 9999 }), 300)
      busy.current = false
      setState('idle')
    }, 1100)
  }

  const spin = (dir = 1, power = 1) => {
    if (busy.current || wonRef.current >= TOTAL) return
    unlockAudio()
    unlockSounds()
    music.play()
    busy.current = true
    setState('spinning')
    setWinSeg(null)
    playSound('whoosh')
    navigator.vibrate?.(25)

    const target = Math.floor(Math.random() * N)
    const off = (Math.random() - 0.5) * STEP * 0.55
    const f = (((-90 - target * STEP - STEP / 2 + off) % 360) + 360) % 360
    const start = angle.current
    const s = ((start % 360) + 360) % 360
    const turns = 5 + Math.round(power * 2)
    const end = dir > 0 ? start + ((((f - s) % 360) + 360) % 360) + 360 * turns : start - ((((s - f) % 360) + 360) % 360) - 360 * turns
    const dur = 5600 + power * 700
    const t0 = performance.now()
    let lastSlot = slotOf(start)
    const ease = (x) => 1 - Math.pow(1 - x, 3.6)

    const step = (t) => {
      const x = Math.min(1, (t - t0) / dur)
      angle.current = start + (end - start) * ease(x)
      const sl = slotOf(angle.current)
      if (sl !== lastSlot) {
        lastSlot = sl
        kick(dir)
        sfx.click()
        if (x > 0.55) navigator.vibrate?.(6)
      }
      if (x < 1) requestAnimationFrame(step)
      else land(target)
    }
    requestAnimationFrame(step)
  }

  // Wischen zum Andrehen
  const angAt = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const cx = r.left + (r.width * C) / 400
    const cy = r.top + (r.height * C) / 420
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI
  }
  const onDown = (e) => {
    if (busy.current || wonRef.current >= TOTAL) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    drag.current = { last: angAt(e), hist: [{ a: 0, t: performance.now() }], total: 0, slot: slotOf(angle.current) }
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    const a = angAt(e)
    let delta = a - d.last
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    d.last = a
    d.total += delta
    angle.current += delta
    const sl = slotOf(angle.current)
    if (sl !== d.slot) {
      d.slot = sl
      kick(delta >= 0 ? 1 : -1)
      sfx.click()
    }
    const now = performance.now()
    d.hist.push({ a: d.total, t: now })
    while (d.hist.length > 2 && now - d.hist[0].t > 120) d.hist.shift()
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const h = d.hist
    const dt = (h[h.length - 1].t - h[0].t) / 1000 || 1
    const v = (h[h.length - 1].a - h[0].a) / dt // Grad pro Sekunde
    if (Math.abs(v) > 160) spin(v > 0 ? 1 : -1, Math.min(1.6, Math.abs(v) / 700))
  }

  const showToast = (m) => {
    setToast(m)
    setTimeout(() => setToast(''), 3200)
  }

  const copy = async (i) => {
    sfx.pop()
    try {
      if (!navigator.clipboard || !window.ClipboardItem) throw new Error('x')
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blobOf(STICKERS[i]) })])
      showToast('Kopiert! Jetzt in WhatsApp ins Textfeld tippen und „Einfügen“.')
    } catch {
      showToast('Halte den Sticker kurz gedrückt und tippe auf „Kopieren“.')
    }
  }

  const save = async (i) => {
    sfx.pop()
    const name = `Sticker-${i + 1}.png`
    try {
      const blob = await blobOf(STICKERS[i])
      const file = new File([blob], name, { type: 'image/png' })
      if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      showToast('Sticker gespeichert.')
    } catch (e) {
      if (e?.name !== 'AbortError') showToast('Halte den Sticker gedrückt und tippe auf „In Fotos sichern“.')
    }
  }

  const left = TOTAL - won

  return (
    <DoorLayout door={door}>
      <style>{`
        .sw-bulb { fill: #fff6c9; }
        .sw-bulb.b1 { animation: swB 1.2s steps(1) infinite; }
        .sw-bulb.b2 { animation: swB 1.2s steps(1) infinite .6s; }
        .sw-wheel.spinning .sw-bulb.b1 { animation-duration: .25s; }
        .sw-wheel.spinning .sw-bulb.b2 { animation-duration: .25s; animation-delay: .125s; }
        .sw-wheel.win .sw-bulb { animation: swFlash .18s steps(1) infinite; }
        @keyframes swB { 0% { fill: #fff6c9 } 50% { fill: #8a6a22 } }
        @keyframes swFlash { 0% { fill: #fff } 50% { fill: #ff4d79 } }
        .sw-winseg { animation: swSeg .3s ease-in-out infinite alternate; }
        @keyframes swSeg { from { opacity: .05 } to { opacity: .55 } }
        .sw-rays { background: repeating-conic-gradient(from 0deg, rgba(255,255,255,.16) 0 10deg, transparent 10deg 20deg); animation: swRot 18s linear infinite; }
        .sw-rays.fast { animation-duration: 3s; }
        @keyframes swRot { to { transform: rotate(360deg) } }
        .sw-sticker { -webkit-touch-callout: default; -webkit-user-select: auto; user-select: auto; }
      `}</style>

      <div className="mx-auto w-full max-w-[440px]">
        <div className="text-center">
          <div className="font-hand text-[40px] font-bold leading-none text-ink">Sticker-Glücksrad</div>
          <div className="mt-1 text-[14px] font-bold text-ink/70">Jeder Dreh bringt dir einen neuen WhatsApp-Sticker</div>
        </div>

        <motion.div animate={stage} className="relative mt-3 overflow-hidden rounded-[28px] border-[2.4px] border-ink bg-[radial-gradient(circle_at_50%_40%,#5b3fb8_0%,#2a1d55_60%,#170f33_100%)] px-3 pb-2 pt-4 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          <div className="pointer-events-none absolute left-1/2 top-[46%] h-[200%] w-[200%] -translate-x-1/2 -translate-y-1/2">
            <div className={`sw-rays h-full w-full rounded-full ${state !== 'idle' ? 'fast' : ''}`} />
          </div>
          <div className="relative" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <Wheel wheelRef={wheelRef} flapRef={flapRef} state={state} winSeg={winSeg} />
          </div>
          <div className="relative -mt-1 pb-1 text-center text-[12px] font-bold uppercase tracking-[0.18em] text-white/60">{left > 0 ? 'Am Rad wischen oder Knopf drücken' : 'Alle Sticker gewonnen'}</div>
        </motion.div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-[16px] border-2 border-ink bg-white px-3 py-2 shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
            <Ticket className="h-6 w-6 text-[#ff4d79]" strokeWidth={2.4} />
            <div className="flex gap-1">
              {Array.from({ length: TOTAL }).map((_, i) => (
                <motion.span key={i} className="block h-3.5 w-2.5 rounded-[3px] border-[1.5px] border-ink" animate={{ backgroundColor: i < left ? '#ffb627' : '#e9e4f5' }} />
              ))}
            </div>
            <span className="text-[14px] font-extrabold text-ink">{left}</span>
          </div>
          <motion.button
            type="button"
            onClick={() => spin(1, 1)}
            disabled={state !== 'idle' || left === 0}
            whileTap={{ scale: 0.93 }}
            className="btn-accent flex-1 whitespace-nowrap !bg-[linear-gradient(180deg,#ff6b93,#e8336a)] !text-[24px] disabled:opacity-50"
          >
            {left === 0 ? 'Fertig!' : state === 'idle' ? 'Drehen!' : 'Läuft …'}
          </motion.button>
        </div>

        {/* Sammlung */}
        <div className="mt-6 rounded-[22px] border-[2.4px] border-ink bg-white/90 p-4 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          <div className="flex items-baseline justify-between">
            <div className="font-hand text-[28px] font-bold leading-none text-ink">Deine Sticker</div>
            <div className="text-[13px] font-extrabold text-ink/60">
              {won} / {TOTAL}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2.5">
            {STICKERS.map((src, i) => {
              const has = i < won
              return (
                <button
                  key={src}
                  type="button"
                  disabled={!has}
                  onClick={() => {
                    sfx.pop()
                    setIsNew(false)
                    setGuide(false)
                    setPopup(i)
                  }}
                  className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-[14px] border-2 ${has ? 'border-ink bg-[#f3eefc]' : 'border-dashed border-ink/25 bg-ink/5'}`}
                >
                  {has ? <motion.img src={src} alt={`Sticker ${i + 1}`} className="h-full w-full object-contain p-1" initial={{ scale: 0.2, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} /> : <Lock className="h-5 w-5 text-ink/25" />}
                </button>
              )
            })}
          </div>
        </div>

        {isTestMode && (
          <button
            type="button"
            onClick={() => {
              saveWon(0)
              setWon(0)
              setWinSeg(null)
            }}
            className="mx-auto mt-4 block text-[12px] font-bold text-ink/50 underline"
          >
            (Test) Drehs zurücksetzen
          </button>
        )}
      </div>

      {/* Gewinn-Fenster */}
      <AnimatePresence>
        {popup !== null && (
          <motion.div key="pop" className="fixed inset-0 z-[80] flex justify-center overflow-y-auto bg-[rgba(23,15,51,0.72)] p-4 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: 0.2 } }} onClick={() => setPopup(null)}>
            <motion.div
              className="relative my-auto w-full max-w-[370px] overflow-hidden rounded-[28px] border-[2.4px] border-ink bg-[linear-gradient(180deg,#2a1d55,#5b3fb8)] p-5 text-center text-white shadow-[4px_5px_0_rgb(var(--ink-rgb))]"
              initial={{ scale: 0.4, y: 80 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 230, damping: 17 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" onClick={() => setPopup(null)} className="absolute right-3 top-3 rounded-full bg-white/15 p-1.5" aria-label="Schließen">
                <X className="h-5 w-5" />
              </button>
              <div className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-[#ffd27a]">{isNew ? 'Gewonnen' : 'Deine Sammlung'}</div>
              <div className="font-hand text-[38px] font-bold leading-none">Sticker #{popup + 1}</div>

              <div className="relative mx-auto mt-3 flex h-[230px] w-[230px] items-center justify-center">
                <div className="pointer-events-none absolute inset-[-50px]">
                  <div className="sw-rays h-full w-full rounded-full" />
                </div>
                <motion.img
                  key={popup}
                  src={STICKERS[popup]}
                  alt={`Sticker ${popup + 1}`}
                  className="sw-sticker relative block h-full w-full object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 13, delay: 0.1 }}
                />
              </div>

              <button type="button" onClick={() => copy(popup)} className="btn-accent mt-4 w-full gap-2 !bg-[linear-gradient(180deg,#ff6b93,#e8336a)] !text-[22px]">
                <Copy className="h-5 w-5" strokeWidth={2.6} /> Als Sticker kopieren
              </button>
              <button type="button" onClick={() => save(popup)} className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-[16px] border-2 border-ink bg-white py-2.5 text-[15px] font-extrabold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
                <ImageDown className="h-5 w-5" /> In Fotos sichern
              </button>

              <button type="button" onClick={() => setGuide((g) => !g)} className="mx-auto mt-3 flex items-center gap-1 text-[13px] font-extrabold text-[#ffd27a]">
                So wird er zum WhatsApp-Sticker <ChevronDown className={`h-4 w-4 transition-transform ${guide ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {guide && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mt-2 space-y-2 text-left text-[13px] font-semibold leading-snug text-white/90">
                      <div className="rounded-[14px] bg-white/10 p-3">
                        <div className="mb-1 text-[11px] font-extrabold uppercase tracking-widest text-[#ffd27a]">Schnell</div>
                        <ol className="list-decimal space-y-0.5 pl-4">
                          <li>„Als Sticker kopieren“ tippen</li>
                          <li>WhatsApp-Chat öffnen, ins Textfeld tippen, „Einfügen“</li>
                          <li>Senden – er kommt als Sticker an</li>
                          <li>Sticker im Chat antippen → „Zu Favoriten hinzufügen“, dann hast du ihn immer</li>
                        </ol>
                      </div>
                      <div className="rounded-[14px] bg-white/10 p-3">
                        <div className="mb-1 text-[11px] font-extrabold uppercase tracking-widest text-[#ffd27a]">Fest speichern</div>
                        <ol className="list-decimal space-y-0.5 pl-4">
                          <li>„In Fotos sichern“ tippen</li>
                          <li>In WhatsApp: Sticker-Symbol → „+“ (Sticker erstellen)</li>
                          <li>Das Bild aus Fotos wählen – fertig</li>
                        </ol>
                      </div>
                      <div className="text-center text-[12px] text-white/60">Oder einfach den Sticker oben gedrückt halten.</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div key="t" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="fixed bottom-6 left-0 right-0 z-[90] mx-auto w-[88%] max-w-[360px] rounded-[16px] border-2 border-ink bg-white px-4 py-2.5 text-center text-[14px] font-bold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </DoorLayout>
  )
}
