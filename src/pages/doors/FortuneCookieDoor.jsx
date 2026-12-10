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

const QUOTES = [
  { quote: 'Gib jedem Tag die Chance, der schönste deines Lebens zu werden.', sign: 'Mark Twain' },
  { quote: 'Auch eine Reise von tausend Meilen beginnt mit dem ersten Schritt.', sign: 'Laozi' },
  { quote: 'Es ist besser, ein Licht anzuzünden, als über die Dunkelheit zu klagen.', sign: 'Konfuzius' },
  { quote: 'Glück ist das Einzige, das sich verdoppelt, wenn man es teilt.', sign: 'Albert Schweitzer' },
  { quote: 'Ein Lächeln ist die kürzeste Verbindung zwischen zwei Menschen.', sign: 'Victor Borge' },
  { quote: 'Fällst du siebenmal, steh achtmal auf.', sign: 'Japanisches Sprichwort' },
  { quote: 'Wohin du auch gehst, geh mit deinem ganzen Herzen.', sign: 'Konfuzius' },
  { quote: 'Und jedem Anfang wohnt ein Zauber inne.', sign: 'Hermann Hesse' },
  { quote: 'Die beste Zeit, einen Baum zu pflanzen, war vor zwanzig Jahren. Die nächstbeste ist jetzt.', sign: 'Chinesisches Sprichwort' },
  { quote: 'Wenn der Wind der Veränderung weht, bauen die einen Mauern und die anderen Windmühlen.', sign: 'Chinesisches Sprichwort' },
  { quote: 'Glück entsteht oft durch Aufmerksamkeit in kleinen Dingen.', sign: 'Wilhelm Busch' },
  { quote: 'Das Glück wohnt nicht im Besitz und nicht im Gold, das Glück wohnt in der Seele.', sign: 'Demokrit' },
]
const LOOP = './media/music/cookie-loop.mp3'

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
  gong() {
    const c = ac()
    if (!c) return
    const t = c.currentTime
    ;[[92, 0.5], [92 * 2.02, 0.28], [92 * 2.76, 0.2], [92 * 4.07, 0.12], [92 * 5.4, 0.06]].forEach(([f, gn]) => {
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(f * 1.02, t)
      o.frequency.exponentialRampToValueAtTime(f, t + 0.4)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(gn, t + 0.03)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5)
      o.connect(g).connect(c.destination)
      o.start(t)
      o.stop(t + 4.6)
    })
    noiseHit({ dur: 0.08, type: 'lowpass', freq: 900, q: 0.7, gain: 0.35, decay: 0.08 })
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

// ───────────── Intro: chinesische Glücks-Szene ─────────────
function Lantern({ x, size, delay, swing }) {
  return (
    <motion.g
      initial={{ y: -260 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 60, damping: 9, delay }}
    >
      <motion.g style={{ originX: `${x}px`, originY: '0px' }} animate={{ rotate: [-swing, swing, -swing] }} transition={{ duration: 3.2 + delay, repeat: Infinity, ease: 'easeInOut' }}>
        <line x1={x} y1={0} x2={x} y2={size * 0.9} stroke="#7a4a12" strokeWidth="2" />
        <g transform={`translate(${x} ${size * 0.9})`}>
          <rect x={-size * 0.28} y={0} width={size * 0.56} height={size * 0.14} rx="3" fill="url(#ck-gold)" />
          <ellipse cx="0" cy={size * 0.62} rx={size * 0.55} ry={size * 0.5} fill="url(#ck-lantern)" />
          {[-0.36, -0.12, 0.12, 0.36].map((k) => (
            <path key={k} d={`M ${k * size} ${size * 0.15} Q ${k * size * 1.75} ${size * 0.62} ${k * size} ${size * 1.09}`} stroke="#8e0f0f" strokeWidth="1.6" fill="none" opacity="0.7" />
          ))}
          <ellipse cx="0" cy={size * 0.62} rx={size * 0.3} ry={size * 0.36} fill="#ffcf6a" opacity="0.22" />
          <text x="0" y={size * 0.74} textAnchor="middle" fontSize={size * 0.36} fill="#ffd56a" fontFamily="'PingFang SC','Hiragino Sans GB','Noto Serif SC',serif" fontWeight="700">福</text>
          <rect x={-size * 0.28} y={size * 1.06} width={size * 0.56} height={size * 0.12} rx="3" fill="url(#ck-gold)" />
          {[-0.1, 0, 0.1].map((k) => (
            <line key={k} x1={k * size} y1={size * 1.18} x2={k * size * 1.3} y2={size * 1.6} stroke="#d81e1e" strokeWidth="3" strokeLinecap="round" />
          ))}
        </g>
      </motion.g>
    </motion.g>
  )
}

function Blossom({ x, delay, dur, size }) {
  return (
    <motion.g initial={{ y: -30, x: 0, rotate: 0, opacity: 0 }} animate={{ y: 560, x: [0, 22, -14, 18], rotate: 360, opacity: [0, 1, 1, 0] }} transition={{ duration: dur, delay, repeat: Infinity, ease: 'linear' }}>
      <g transform={`translate(${x} 0) scale(${size})`}>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="0" cy="-6" rx="4.2" ry="6.4" fill="#ffc2d1" transform={`rotate(${r})`} />
        ))}
        <circle r="2.6" fill="#ffd56a" />
      </g>
    </motion.g>
  )
}

function Fret({ y, flip }) {
  // Mäander-Band (chinesisches Zierband)
  const cells = Array.from({ length: 14 })
  return (
    <g transform={`translate(0 ${y}) ${flip ? 'scale(1 -1)' : ''}`}>
      <rect x="0" y="0" width="400" height="26" fill="#8e0f0f" />
      {cells.map((_, i) => (
        <path key={i} d={`M ${i * 29 + 4} 21 v-15 h20 v11 h-13 v-6 h6`} stroke="url(#ck-gold)" strokeWidth="2.6" fill="none" strokeLinejoin="miter" />
      ))}
      <rect x="0" y="24" width="400" height="3" fill="url(#ck-gold)" />
    </g>
  )
}

function Intro({ onStart }) {
  const [go, setGo] = useState(false)
  const start = () => {
    if (go) return
    setGo(true)
    onStart()
  }
  return (
    <motion.div className="relative mt-3 overflow-hidden rounded-[28px] border-[2.4px] border-ink shadow-[3px_4px_0_rgb(var(--ink-rgb))]" animate={go ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 0.5 }}>
      <svg viewBox="0 0 400 520" className="block w-full" aria-hidden="true">
        <defs>
          <radialGradient id="ck-bg" cx="50%" cy="42%" r="75%">
            <stop offset="0" stopColor="#c4161c" />
            <stop offset="0.55" stopColor="#7d0b10" />
            <stop offset="1" stopColor="#3a0507" />
          </radialGradient>
          <linearGradient id="ck-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0b3" />
            <stop offset="0.45" stopColor="#f2c14e" />
            <stop offset="1" stopColor="#a8700f" />
          </linearGradient>
          <radialGradient id="ck-lantern" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#ff6b4a" />
            <stop offset="0.6" stopColor="#d81e1e" />
            <stop offset="1" stopColor="#7d0b10" />
          </radialGradient>
          <radialGradient id="ck-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ffd56a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffd56a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="520" fill="url(#ck-bg)" />
        {/* Wolken-Ornamente */}
        {[
          [70, 300, 1],
          [330, 250, -1],
          [300, 420, 1],
          [90, 440, -1],
        ].map(([x, y, f], i) => (
          <motion.path
            key={i}
            d="M0 0 c10 -16 30 -16 36 0 c6 -12 24 -12 28 2 c14 -2 18 16 4 20 h-66 c-14 -4 -12 -22 -2 -22 z"
            transform={`translate(${x} ${y}) scale(${f} 1)`}
            fill="none"
            stroke="url(#ck-gold)"
            strokeWidth="2"
            opacity="0.45"
            animate={{ x: [0, 8 * f, 0] }}
            transition={{ duration: 6 + i, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
        <Fret y={0} />
        <Fret y={520} flip />
        {/* Lichtschein */}
        <motion.circle cx="200" cy="208" r="170" fill="url(#ck-glow)" animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 3, repeat: Infinity }} />
        {/* Medaillon */}
        <g transform="translate(0 -42)">
        <motion.g initial={{ scale: 0, rotate: -90 }} animate={go ? { scale: [1, 1.25, 0], rotate: [0, 0, 180], opacity: [1, 1, 0] } : { scale: 1, rotate: 0 }} transition={go ? { duration: 1.4, times: [0, 0.3, 1] } : { type: 'spring', stiffness: 70, damping: 11, delay: 0.6 }} style={{ originX: '200px', originY: '250px' }}>
          <circle cx="200" cy="250" r="92" fill="#8e0f0f" stroke="url(#ck-gold)" strokeWidth="8" />
          <circle cx="200" cy="250" r="78" fill="none" stroke="url(#ck-gold)" strokeWidth="2" strokeDasharray="4 6" />
          <motion.g animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} style={{ originX: '200px', originY: '250px' }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <circle key={i} cx={200 + 85 * Math.cos((i * Math.PI) / 4)} cy={250 + 85 * Math.sin((i * Math.PI) / 4)} r="4" fill="#ffd56a" />
            ))}
          </motion.g>
          <text x="200" y="282" textAnchor="middle" fontSize="96" fill="url(#ck-gold)" fontFamily="'PingFang SC','Hiragino Sans GB','Noto Serif SC',serif" fontWeight="700">
            福
          </text>
        </motion.g>
        </g>
        <Lantern x={70} size={62} delay={0.1} swing={5} />
        <Lantern x={330} size={62} delay={0.25} swing={6} />
        <Lantern x={200} size={40} delay={0.4} swing={4} />
        {[30, 110, 180, 260, 340, 380].map((x, i) => (
          <Blossom key={i} x={x} delay={i * 0.9} dur={7 + (i % 3)} size={0.8 + (i % 2) * 0.4} />
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-[7%] flex flex-col items-center px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 0 } : { opacity: 1, y: 0 }} transition={{ delay: go ? 0 : 1.1 }} className="font-serif text-[30px] font-bold leading-none text-[#ffe08a] [text-shadow:0_2px_0_#5a0507]">
          Dein Glückskeks
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={go ? { opacity: 0 } : { opacity: 1 }} transition={{ delay: go ? 0 : 1.4 }} className="mt-1 text-[13px] font-bold uppercase tracking-[0.22em] text-[#ffd9a0]/80">
          Was das Glück heute für dich bereithält
        </motion.div>
        <motion.button
          type="button"
          onClick={start}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={go ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: [1, 1.05, 1] }}
          transition={go ? { duration: 0.2 } : { opacity: { delay: 1.7 }, scale: { delay: 1.7, duration: 1.4, repeat: Infinity } }}
          className="mt-4 rounded-full border-[2.4px] border-[#ffe08a] bg-[linear-gradient(180deg,#e8342f,#a3121a)] px-8 py-2.5 font-serif text-[22px] font-bold text-[#ffe08a] shadow-[0_6px_0_#5a0507]"
        >
          Glück öffnen
        </motion.button>
      </div>
    </motion.div>
  )
}

export default function FortuneCookieDoor({ door }) {
  const music = useMusic()
  const api = useRef(null)
  const [phase, setPhase] = useState('intro') // intro | bag | cookie | cracking | note
  const [pressure, setPressure] = useState(0)
  const [idx, setIdx] = useState(0) // Index in QUOTES
  const hold = useRef({ on: false, p: 0, raf: 0, last: 0, x0: 0, t0: 0, w: 1, tick: 0 })
  const phaseRef = useRef(phase)
  const noteRef = useRef(null)
  phaseRef.current = phase

  useEffect(() => {
    if (phase !== 'note') return undefined
    const id = setTimeout(() => noteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 450)
    return () => clearTimeout(id)
  }, [phase, idx])

  const note = QUOTES[idx % QUOTES.length]
  const noteTextRef = useRef(note.quote)
  noteTextRef.current = note.quote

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

  const loopRef = useRef(null)
  const wake = () => {
    unlockAudio()
    ac()
  }
  // eigene Musik für dieses Türchen, beim Verlassen zurück zur Weihnachtsmusik
  useEffect(
    () => () => {
      loopRef.current?.pause()
      music.resumeFromMedia()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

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
    api.current?.setPaper(noteTextRef.current)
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

  const startIntro = () => {
    wake()
    music.play()
    music.pauseForMedia()
    if (!loopRef.current) {
      const a = new Audio(LOOP)
      a.loop = true
      loopRef.current = a
    }
    loopRef.current.play().catch(() => {})
    snd.gong()
    navigator.vibrate?.(60)
    setTimeout(() => {
      phaseRef.current = 'bag'
      setPhase('bag')
    }, 1500)
  }

  useEffect(() => {
    import('./FortuneCookie3D') // vorladen, während das Intro läuft
  }, [])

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
        {phase !== 'intro' && (
          <div className="text-center">
            <div className="font-hand text-[40px] font-bold leading-none text-ink">Dein Glückskeks</div>
            <div className="mt-1 text-[14px] font-bold text-ink/70">Was steht heute für dich drin?</div>
          </div>
        )}

        {phase === 'intro' ? (
          <Intro onStart={startIntro} />
        ) : (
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
        )}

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
