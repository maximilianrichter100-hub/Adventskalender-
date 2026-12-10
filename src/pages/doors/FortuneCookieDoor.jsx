import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { RotateCcw } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { unlockAudio } from './sfx'

const FortuneCookie3D = lazy(() => import('./FortuneCookie3D'))

/**
 * Türchen: 3D-Glückskeks – Beutel aufblähen/platzen lassen, Keks knacken, Zettel lesen.
 */

const MAIN = {
  quote: 'Glaub an deine Träume – manchmal sind sie schon auf dem Weg zu dir.',
  sign: 'Von Maxi • Noch ein paar Tage bis zum 25. Dezember in den USA & danach Sonne in Florida.',
}
const MORE = [
  { quote: 'Ein Leben ohne Mops ist möglich, aber sinnlos.', sign: 'Loriot – und ein Leben ohne dich übrigens auch. Maxi' },
  { quote: 'Glück ist, wenn das Flugzeug landet und du schon am Gate wartest.', sign: 'Maxi' },
  { quote: 'Konfuzius sagt: Wer zu viele Glückskekse isst, bekommt trotzdem nicht genug Küsse. Das ändern wir am 25.', sign: 'Maxi' },
  { quote: 'Ein Krokodil in Florida lässt ausrichten: Er kommt bald. Glaub ihm.', sign: 'Maxi' },
  { quote: 'Die schönste Aussicht hat man nicht von oben, sondern neben dem richtigen Menschen.', sign: 'Maxi' },
  { quote: 'Bald zählen wir keine Tage mehr, sondern Sonnenuntergänge.', sign: 'Maxi' },
  { quote: 'Dein Lächeln ist das einzige, was ich ohne Übergepäck mitnehmen will.', sign: 'Maxi' },
  { quote: 'Heute ist ein guter Tag, um jemanden in Deutschland ein bisschen zu vermissen. Er vermisst dich mehr.', sign: 'Maxi' },
]

// ───────────── prozedurale Sounds (Web Audio) ─────────────
let actx = null
function ac() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    actx = new AC()
  }
  if (actx.state === 'suspended') actx.resume()
  return actx
}
function noiseBuf(c, dur) {
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}
function noiseHit({ at = 0, dur = 0.03, type = 'bandpass', freq = 4000, q = 1.2, gain = 0.2, decay }) {
  const c = ac()
  if (!c) return
  const t = c.currentTime + at
  const src = c.createBufferSource()
  src.buffer = noiseBuf(c, dur + 0.02)
  const f = c.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  const g = c.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0008, t + (decay || dur))
  src.connect(f).connect(g).connect(c.destination)
  src.start(t)
  src.stop(t + dur + 0.05)
}
const snd = {
  crackle(p) {
    const n = 1 + Math.floor(Math.random() * 3)
    for (let i = 0; i < n; i++) noiseHit({ at: Math.random() * 0.06, dur: 0.012 + Math.random() * 0.02, freq: 2500 + Math.random() * 5000, q: 2, gain: 0.05 + p * 0.18 })
  },
  plop() {
    const c = ac()
    if (!c) return
    const t = c.currentTime
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(230, t)
    o.frequency.exponentialRampToValueAtTime(48, t + 0.22)
    g.gain.setValueAtTime(0.9, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3)
    o.connect(g).connect(c.destination)
    o.start(t)
    o.stop(t + 0.32)
    noiseHit({ dur: 0.18, type: 'lowpass', freq: 1400, q: 0.7, gain: 0.8, decay: 0.16 })
    noiseHit({ dur: 0.02, type: 'highpass', freq: 3000, q: 0.7, gain: 0.5 })
    for (let i = 0; i < 8; i++) noiseHit({ at: 0.05 + i * 0.03 + Math.random() * 0.03, dur: 0.02, freq: 3000 + Math.random() * 4000, q: 2, gain: 0.12 })
  },
  crunch() {
    for (let i = 0; i < 9; i++) noiseHit({ at: i * 0.028 + Math.random() * 0.02, dur: 0.03 + Math.random() * 0.03, freq: 1200 + Math.random() * 2600, q: 1.6, gain: 0.45 - i * 0.03 })
    noiseHit({ dur: 0.05, type: 'lowpass', freq: 600, q: 0.8, gain: 0.5 })
  },
  paper() {
    noiseHit({ at: 0.35, dur: 0.6, type: 'bandpass', freq: 5200, q: 0.6, gain: 0.07, decay: 0.6 })
  },
  chime() {
    const c = ac()
    if (!c) return
    ;[784, 988, 1175, 1568].forEach((f, i) => {
      const t = c.currentTime + i * 0.09
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = 'triangle'
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
      o.connect(g).connect(c.destination)
      o.start(t)
      o.stop(t + 1)
    })
  },
}

export default function FortuneCookieDoor({ door }) {
  const music = useMusic()
  const api = useRef(null)
  const [phase, setPhase] = useState('bag') // bag | cookie | cracking | note
  const [pressure, setPressure] = useState(0)
  const [idx, setIdx] = useState(0) // 0 = Hauptspruch, danach MORE
  const hold = useRef({ on: false, p: 0, raf: 0, last: 0, x0: 0, t0: 0, w: 1, tick: 0 })
  const phaseRef = useRef(phase)
  const noteRef = useRef(null)
  phaseRef.current = phase

  useEffect(() => {
    if (phase !== 'note') return undefined
    const id = setTimeout(() => noteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 450)
    return () => clearTimeout(id)
  }, [phase, idx])

  const note = idx === 0 ? MAIN : MORE[(idx - 1) % MORE.length]

  // Druck-Schleife
  useEffect(() => {
    const h = hold.current
    let last = performance.now()
    const loop = (t) => {
      const dt = Math.min(0.25, (t - last) / 1000)
      last = t
      if (phaseRef.current === 'bag') {
        if (h.on) {
          h.p = Math.min(1, h.p + dt / 1.7)
          h.tick += dt
          const iv = 0.16 - h.p * 0.11
          if (h.tick > iv) {
            h.tick = 0
            snd.crackle(h.p)
            navigator.vibrate?.(Math.round(8 + h.p * 22))
          }
          if (h.p >= 1) {
            h.on = false
            doPop(1)
          }
        } else if (h.p > 0) {
          h.p = Math.max(0, h.p - dt / 0.9)
        }
        api.current?.setPressure(h.p)
        setPressure((old) => (Math.abs(old - h.p) > 0.01 || (h.p === 0 && old !== 0) ? h.p : old))
      }
      h.raf = requestAnimationFrame(loop)
    }
    h.raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(h.raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const wake = () => {
    unlockAudio()
    ac()
    music.play()
  }

  const doPop = (dir) => {
    if (phaseRef.current !== 'bag') return
    phaseRef.current = 'cookie'
    hold.current.p = 0
    setPressure(0)
    snd.plop()
    navigator.vibrate?.([70, 30, 40])
    api.current?.pop(dir)
    confetti({ particleCount: 60, spread: 90, startVelocity: 28, origin: { y: 0.45 }, colors: ['#ffd56a', '#ffb627', '#d81e1e', '#fff3c4'], scalar: 0.8, zIndex: 50 })
    setTimeout(() => setPhase('cookie'), 850)
  }

  const crack = () => {
    if (phaseRef.current !== 'cookie') return
    phaseRef.current = 'cracking'
    setPhase('cracking')
    snd.crunch()
    snd.paper()
    navigator.vibrate?.([30, 20, 50])
    api.current?.crack()
    setTimeout(() => {
      setPhase('note')
      snd.chime()
      const colors = ['#ffd56a', '#d81e1e', '#2c4aa8', '#ffffff']
      confetti({ particleCount: 120, spread: 110, origin: { y: 0.35 }, colors, zIndex: 9999 })
      setTimeout(() => confetti({ particleCount: 80, spread: 160, startVelocity: 22, origin: { y: 0.3 }, colors, zIndex: 9999 }), 300)
    }, 1700)
  }

  const onDown = (e) => {
    wake()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const h = hold.current
    h.x0 = e.clientX
    h.t0 = performance.now()
    h.w = e.currentTarget.getBoundingClientRect().width
    if (phaseRef.current === 'bag') {
      h.on = true
      h.tick = 1
    }
  }
  const onMove = (e) => {
    const h = hold.current
    if (phaseRef.current !== 'bag' || !h.on) return
    const dx = e.clientX - h.x0
    if (Math.abs(dx) > h.w * 0.38 && performance.now() - h.t0 < 900) {
      h.on = false
      noiseHit({ dur: 0.12, type: 'highpass', freq: 2500, q: 0.5, gain: 0.25, decay: 0.12 }) // Reißen
      doPop(Math.sign(dx))
    }
  }
  const onUp = () => {
    const h = hold.current
    const wasTap = performance.now() - h.t0 < 300
    h.on = false
    if (phaseRef.current === 'cookie' && wasTap) crack()
  }

  const another = () => {
    wake()
    setIdx((i) => i + 1)
    hold.current.p = 0
    api.current?.reset()
    phaseRef.current = 'bag'
    setPhase('bag')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hint =
    phase === 'bag'
      ? pressure > 0.02
        ? 'Weiter drücken …'
        : 'Halte den Beutel gedrückt, bis der Druck platzt – oder wische zum Aufreißen'
      : phase === 'cookie'
        ? 'Tippe auf den Keks, um ihn zu knacken'
        : phase === 'cracking'
          ? ' '
          : ''

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[460px]">
        <div className="text-center">
          <div className="font-hand text-[40px] font-bold leading-none text-ink">Dein Glückskeks</div>
          <div className="mt-1 text-[14px] font-bold text-ink/70">Was steht heute für dich drin?</div>
        </div>

        <div className="relative mt-3 overflow-hidden rounded-[28px] border-[2.4px] border-ink bg-[radial-gradient(ellipse_at_50%_30%,#4a2412_0%,#1e0f0a_55%,#0b0605_100%)] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          {/* warmer Spot */}
          <div className="pointer-events-none absolute left-1/2 top-[-30%] h-[90%] w-[80%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,200,120,0.28),transparent)]" />
          <div className="relative touch-none select-none" style={{ WebkitTouchCallout: 'none' }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <Suspense fallback={<div className="flex h-[380px] items-center justify-center text-[14px] font-bold text-white/60">Glückskeks wird gebacken …</div>}>
              <FortuneCookie3D apiRef={api} height={380} />
            </Suspense>
          </div>

          {/* Druck-Anzeige */}
          <div className="relative mx-5 mb-3 h-2.5 overflow-hidden rounded-full bg-white/10" style={{ opacity: phase === 'bag' ? 1 : 0, transition: 'opacity .3s' }}>
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#ffd56a,#ff8a3d,#d81e1e)]" style={{ width: `${pressure * 100}%` }} />
          </div>
          <div className="relative min-h-[40px] px-5 pb-4 text-center text-[13px] font-bold uppercase leading-snug tracking-[0.12em] text-[#ffd9a0]/85">{hint}</div>
        </div>

        <AnimatePresence>
          {phase === 'note' && (
            <motion.div ref={noteRef} key={idx} className="mt-5" style={{ perspective: 900 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div
                className="relative overflow-hidden rounded-[6px] bg-[#fffdf6] px-6 py-7 text-center shadow-[0_14px_30px_rgba(0,0,0,0.28)]"
                style={{ transformOrigin: 'top center', backgroundImage: 'repeating-linear-gradient(0deg, rgba(120,90,40,0.035) 0 2px, transparent 2px 5px)' }}
                initial={{ rotateX: -88, scaleY: 0.2 }}
                animate={{ rotateX: 0, scaleY: 1 }}
                transition={{ type: 'spring', stiffness: 120, damping: 14 }}
              >
                <div className="absolute inset-x-0 top-2 h-[5px] bg-[#c4161c]" />
                <div className="absolute inset-x-0 top-[10px] h-[2px] bg-[#c4161c]/40" />
                <div className="absolute inset-x-0 bottom-2 h-[5px] bg-[#2c4aa8]" />
                <div className="absolute inset-x-0 bottom-[10px] h-[2px] bg-[#2c4aa8]/40" />
                <div className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#c4161c]">Dein Glücksspruch</div>
                <motion.p className="mt-3 font-serif text-[23px] italic leading-snug text-[#3b1d0e]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                  „{note.quote}“
                </motion.p>
                <motion.p className="mx-auto mt-4 max-w-[320px] font-hand text-[20px] font-bold leading-tight text-[#2c4aa8]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                  {note.sign}
                </motion.p>
                <svg viewBox="0 0 40 36" className="mx-auto mt-3 h-6 w-6" aria-hidden="true">
                  <path d="M20 34 C4 22 0 14 4 8 C8 2 16 3 20 10 C24 3 32 2 36 8 C40 14 36 22 20 34 Z" fill="#d81e1e" />
                </svg>
              </motion.div>
              <motion.button type="button" onClick={another} whileTap={{ scale: 0.95 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mx-auto mt-5 flex items-center gap-2 rounded-full border-2 border-ink bg-white px-5 py-2.5 text-[15px] font-extrabold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
                <RotateCcw className="h-4 w-4" strokeWidth={2.6} /> Noch einen Glückskeks öffnen
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}
