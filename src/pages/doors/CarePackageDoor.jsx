import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { getNow, isTestMode } from '../../lib/time'

/**
 * Türchen 19: Digital Care Package. Schwarz & clean.
 * Paket antippen → Deckel fliegt weg, 4 Sachen kommen raus:
 * Glas mit 5 Zetteln, Mystery Gift (erst ab 25.12.), Nagellack & Sticker, Plattenspieler (Roar).
 */
const KEY = 'care-19-v1'
const SONG = './media/door19/roar.mp3'
const store = () => (isTestMode ? sessionStorage : localStorage)
const SF = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif'
const RED = '#e10600'
const NOTES = [
  'Ich liebe, wie du lachst, wenn du eigentlich ernst bleiben willst.',
  'Ich liebe, dass sich mit dir selbst ein normaler Dienstag wie Urlaub anfühlt.',
  'Ich liebe, wie du mich ansiehst, wenn du denkst, ich merk’s nicht.',
  'Ich liebe, dass du mein Zuhause bist, egal auf welchem Kontinent.',
  'Ich liebe, dass ich bei dir einfach ich sein kann.',
]
const haptic = (ms = 10) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* egal */
  }
}
const Heart = ({ size = 16, color = RED }) => (
  <svg width={size} height={size} viewBox="0 0 32 30" aria-hidden>
    <path d="M16 28 C6 20 1 14 1 8.5 C1 4 4.5 1 8.5 1 C12 1 14.5 3 16 5.5 C17.5 3 20 1 23.5 1 C27.5 1 31 4 31 8.5 C31 14 26 20 16 28Z" fill={color} />
  </svg>
)

// ───────── Zeichnungen ─────────
function Box({ open }) {
  return (
    <svg viewBox="0 0 300 250" className="w-full overflow-visible">
      <defs>
        <linearGradient id="bxF" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99a69" />
          <stop offset="1" stopColor="#b48455" />
        </linearGradient>
        <linearGradient id="bxS" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a6784b" />
          <stop offset="1" stopColor="#8f6540" />
        </linearGradient>
        <radialGradient id="bxGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff4d6" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff4d6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="236" rx="128" ry="10" fill="#000" opacity=".55" />
      {/* Innenraum + Licht */}
      <path d="M40 92 L72 56 L290 56 L258 92Z" fill="#5d4128" />
      {open && <motion.ellipse cx="165" cy="70" rx="150" ry="70" fill="url(#bxGlow)" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 1, 0.7], scale: [0.4, 1.2, 1] }} transition={{ duration: 1.1 }} />}
      {/* Seite + Front */}
      <path d="M258 92 L290 56 L290 190 L258 228Z" fill="url(#bxS)" />
      <rect x="40" y="92" width="218" height="136" fill="url(#bxF)" />
      <path d="M40 92 H258" stroke="#8a613c" strokeWidth="1.5" opacity=".5" />
      {/* Etikett */}
      <g transform="translate(78 118)">
        <rect width="142" height="84" rx="3" fill="#fbfaf7" />
        <rect width="142" height="15" fill="#111" />
        <text x="71" y="11" textAnchor="middle" fill="#fff" style={{ font: '700 8.5px ' + SF, letterSpacing: '.06em' }}>
          DIGITAL CARE PACKAGE
        </text>
        <text x="8" y="31" fill="#111" style={{ font: '600 6px ' + SF }}>TO:</text>
        <text x="24" y="32" fill="#111" style={{ font: '700 10px ui-monospace, Menlo, monospace' }}>Angelina</text>
        <line x1="8" y1="37" x2="134" y2="37" stroke="#111" strokeWidth=".5" />
        <text x="8" y="49" fill="#111" style={{ font: '600 6px ' + SF }}>FROM:</text>
        <text x="30" y="50" fill="#111" style={{ font: '700 10px ui-monospace, Menlo, monospace' }}>Maxi</text>
        <path transform="translate(112 39) scale(.62)" d="M16 28 C6 20 1 14 1 8.5 C1 4 4.5 1 8.5 1 C12 1 14.5 3 16 5.5 C17.5 3 20 1 23.5 1 C27.5 1 31 4 31 8.5 C31 14 26 20 16 28Z" fill={RED} />
        <g fill="#111">
          {[0, 3, 5, 9, 11, 14, 18, 20, 23, 27, 29, 32, 36, 38, 41, 45, 47, 50, 54, 57, 59, 63, 66, 68, 72, 75, 79, 81, 85, 88, 92, 95, 99, 101, 105, 108, 111, 115, 118].map((x, i) => (
            <rect key={i} x={10 + x} y="59" width={i % 3 ? 1.4 : 2.4} height="16" />
          ))}
        </g>
      </g>
      {/* Deckel */}
      <motion.g
        initial={false}
        animate={open ? { y: -150, x: 40, rotate: 18, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.5, 0, 0.3, 1] }}
        style={{ transformOrigin: '165px 74px' }}
      >
        <path d="M40 92 L72 56 L290 56 L258 92Z" fill="#dcb084" />
        <path d="M151 92 L183 56 L205 56 L173 92Z" fill="#e9cfae" opacity=".9" />
        <path d="M40 92 L72 56 L290 56 L258 92Z" fill="none" stroke="#b9895a" strokeWidth="1" />
      </motion.g>
    </svg>
  )
}

function Jar({ notesLeft = 5, size = 120 }) {
  const rolls = [
    [44, 96, -20, '#f6efe3'],
    [62, 100, 14, '#ffd9d6'],
    [52, 82, 32, '#fff'],
    [70, 84, -8, '#f6efe3'],
    [58, 66, -28, '#ffd9d6'],
  ].slice(0, notesLeft)
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 120 138">
      <rect x="30" y="12" width="60" height="16" rx="4" fill={RED} />
      <rect x="30" y="22" width="60" height="3" fill="#000" opacity=".2" />
      <rect x="22" y="28" width="76" height="104" rx="20" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.55)" strokeWidth="2" />
      {rolls.map(([x, y, r, c], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <rect x={x - 14} y={y - 5} width="28" height="10" rx="5" fill={c} />
          <rect x={x - 3} y={y - 5} width="4" height="10" fill={RED} opacity=".75" />
        </g>
      ))}
      <path d="M32 44 Q30 80 34 118" stroke="rgba(255,255,255,.35)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Gift({ size = 120, open = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="overflow-visible">
      <rect x="20" y="52" width="80" height="58" rx="4" fill={RED} />
      <rect x="54" y="52" width="12" height="58" fill="#fff" />
      <motion.g initial={false} animate={open ? { y: -40, rotate: -18, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }} style={{ transformOrigin: '60px 46px' }}>
        <rect x="14" y="36" width="92" height="20" rx="4" fill="#c40500" />
        <rect x="54" y="36" width="12" height="20" fill="#fff" />
        <path d="M60 36 C44 16 26 24 40 34 Z M60 36 C76 16 94 24 80 34 Z" fill="#fff" />
      </motion.g>
      <g transform="translate(84 72) rotate(12)">
        <rect width="26" height="18" rx="3" fill="#fbfaf7" />
        <text x="13" y="14" textAnchor="middle" fill="#111" style={{ font: '800 14px ' + SF }}>?</text>
      </g>
    </svg>
  )
}

function Polish({ size = 120, open = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="overflow-visible">
      {/* Stickerbogen */}
      <g transform="translate(62 40) rotate(10)">
        <rect width="44" height="62" rx="5" fill="#fbfaf7" />
        {[0, 1, 2].map((r) =>
          [0, 1].map((c) => <path key={`${r}${c}`} transform={`translate(${7 + c * 18} ${8 + r * 18}) scale(.42)`} d="M16 28 C6 20 1 14 1 8.5 C1 4 4.5 1 8.5 1 C12 1 14.5 3 16 5.5 C17.5 3 20 1 23.5 1 C27.5 1 31 4 31 8.5 C31 14 26 20 16 28Z" fill={(r + c) % 2 ? '#ffb3ad' : RED} />),
        )}
      </g>
      {/* Fläschchen */}
      <motion.g initial={false} animate={open ? { y: -26, rotate: -14 } : { y: 0, rotate: 0 }} style={{ transformOrigin: '38px 30px' }}>
        <rect x="30" y="10" width="16" height="36" rx="3" fill="#111" />
        <rect x="32" y="12" width="3" height="30" rx="1.5" fill="#fff" opacity=".25" />
      </motion.g>
      <rect x="18" y="46" width="40" height="56" rx="12" fill={RED} />
      <rect x="22" y="52" width="6" height="40" rx="3" fill="#fff" opacity=".35" />
      <rect x="30" y="66" width="16" height="16" rx="3" fill="#fbfaf7" opacity=".9" />
    </svg>
  )
}

function Turntable({ size = 120, playing = false, onPlatter = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="overflow-visible">
      <rect x="6" y="14" width="108" height="92" rx="10" fill="#1c1c1e" stroke="#2c2c2e" />
      <circle cx="52" cy="60" r="36" fill="#2c2c2e" />
      {onPlatter && (
        <motion.g animate={playing ? { rotate: 360 } : { rotate: 0 }} transition={playing ? { duration: 1.8, repeat: Infinity, ease: 'linear' } : { duration: 0.3 }} style={{ transformOrigin: '52px 60px' }}>
          <circle cx="52" cy="60" r="34" fill="#0a0a0a" />
          {[29, 24, 19].map((r) => (
            <circle key={r} cx="52" cy="60" r={r} fill="none" stroke="#222" strokeWidth=".8" />
          ))}
          <circle cx="52" cy="60" r="11" fill={RED} />
          <rect x="49" y="51" width="6" height="2" fill="#fff" opacity=".8" />
          <circle cx="52" cy="60" r="1.6" fill="#000" />
        </motion.g>
      )}
      <circle cx="98" cy="28" r="7" fill="#3a3a3c" />
      <motion.g initial={false} animate={{ rotate: playing ? 24 : 0 }} transition={{ duration: 0.7, ease: 'easeInOut' }} style={{ transformOrigin: '98px 28px' }}>
        <path d="M98 28 L100 76 L88 86" stroke="#d1d1d6" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="82" y="83" width="10" height="7" rx="1.5" fill="#d1d1d6" transform="rotate(-35 87 86)" />
      </motion.g>
      <circle cx="18" cy="96" r="3" fill={playing ? RED : '#3a3a3c'} />
    </svg>
  )
}

// ───────── Detailansichten ─────────
function JarView({ st, setSt }) {
  const [shown, setShown] = useState(null)
  const next = st.read % NOTES.length
  const pull = () => {
    haptic(14)
    setShown(next)
    setSt((o) => ({ ...o, read: o.read + 1 }))
  }
  const left = Math.max(0, NOTES.length - st.read)
  return (
    <div className="flex flex-col items-center">
      <motion.button type="button" onClick={pull} whileTap={{ scale: 0.95 }} animate={{ rotate: [0, -2, 2, 0] }} transition={{ duration: 0.5 }} key={st.read} aria-label="Zettel ziehen">
        <Jar size={170} notesLeft={left || NOTES.length} />
      </motion.button>
      <div className="mt-2 h-[150px] w-full max-w-[320px]">
        <AnimatePresence mode="wait">
          {shown !== null ? (
            <motion.div
              key={st.read}
              initial={{ y: -80, scaleY: 0.12, opacity: 0, rotate: -6 }}
              animate={{ y: 0, scaleY: 1, opacity: 1, rotate: -1.5 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18 }}
              className="rounded-[6px] bg-[#fbfaf7] px-5 py-4 text-[18px] font-medium leading-snug text-[#1c1c1e] shadow-[0_12px_30px_rgba(0,0,0,.4)]"
              style={{ transformOrigin: 'top center' }}
            >
              {NOTES[shown]}
              <div className="mt-2 flex items-center justify-between text-[12px] text-[#8e8e93]">
                <span>
                  {shown + 1} / {NOTES.length}
                </span>
                <Heart size={14} />
              </div>
            </motion.div>
          ) : (
            <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-6 text-center text-[15px] text-white/50">
              Tipp aufs Glas
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function GiftView() {
  const unlocked = getNow() >= new Date(2026, 11, 25)
  const [tap, setTap] = useState(0)
  return (
    <div className="flex flex-col items-center">
      <motion.button
        type="button"
        aria-label="Mystery Gift"
        onClick={() => {
          haptic(unlocked ? 30 : [12, 40, 12])
          setTap((t) => t + 1)
        }}
        animate={tap && !unlocked ? { rotate: [0, -9, 9, -6, 6, 0] } : {}}
        transition={{ duration: 0.5 }}
        key={tap}
      >
        <Gift size={170} open={unlocked && tap > 0} />
      </motion.button>
      <p className="mt-5 max-w-[280px] text-center text-[17px] leading-snug text-white/85">
        {unlocked && tap > 0 ? 'Dreh dich mal um.' : tap > 0 ? 'Nicht schummeln. Erst am 25.12., wenn ich bei dir bin.' : 'Nicht vor dem 25.12. öffnen.'}
      </p>
    </div>
  )
}

function PolishView() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col items-center">
      <motion.button type="button" aria-label="Nagellack" whileTap={{ scale: 0.95 }} onClick={() => (haptic(12), setOpen((o) => !o))}>
        <Polish size={170} open={open} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.svg initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} width="150" height="40" viewBox="0 0 150 40" className="mt-2">
            <motion.path d="M10 28 C40 6 60 36 80 18 S130 8 140 22" stroke={RED} strokeWidth="9" strokeLinecap="round" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }} />
          </motion.svg>
        )}
      </AnimatePresence>
      <p className="mt-4 max-w-[290px] text-center text-[17px] leading-snug text-white/85">Nagellack & Sticker für unseren Nägel-Abend. Du lackierst, ich klebe.</p>
    </div>
  )
}

function RecordView({ playing, setPlaying, onPlatter, setOnPlatter }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <Turntable size={230} playing={playing} onPlatter={onPlatter} />
        <AnimatePresence>
          {!onPlatter && (
            <motion.button
              type="button"
              aria-label="Platte auflegen"
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ opacity: 1, y: [0, -4, 0] }}
              exit={{ x: -70, y: -150, scale: 0.9, opacity: 0 }}
              transition={{ y: { duration: 1.6, repeat: Infinity } }}
              onClick={() => {
                haptic(15)
                setOnPlatter(true)
                setTimeout(() => setPlaying(true), 450)
              }}
              className="absolute -bottom-24 left-1/2 -ml-[52px]"
            >
              <svg width="104" height="104" viewBox="0 0 104 104">
                <circle cx="52" cy="52" r="50" fill="#0a0a0a" stroke="#2c2c2e" />
                {[42, 35, 28].map((r) => (
                  <circle key={r} cx="52" cy="52" r={r} fill="none" stroke="#222" />
                ))}
                <circle cx="52" cy="52" r="17" fill={RED} />
                <text x="52" y="50" textAnchor="middle" fill="#fff" style={{ font: '800 8px ' + SF, letterSpacing: '.1em' }}>
                  ROAR
                </text>
                <circle cx="52" cy="54" r="2" fill="#000" />
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div className={onPlatter ? 'mt-6' : 'mt-32'}>
        {onPlatter ? (
          <button type="button" onClick={() => (haptic(10), setPlaying(!playing))} className="h-11 rounded-full bg-white/10 px-6 text-[15px] font-semibold text-white">
            {playing ? 'Pause' : 'Abspielen'}
          </button>
        ) : (
          <p className="text-center text-[15px] text-white/50">Tipp auf die Platte</p>
        )}
      </div>
      {onPlatter && <p className="mt-3 text-[13px] text-white/45">Roar</p>}
    </div>
  )
}

// ───────── Türchen ─────────
const ITEMS = [
  { id: 'jar', label: 'Glas', Icon: (p) => <Jar size={86} {...p} /> },
  { id: 'gift', label: 'Mystery Gift', Icon: (p) => <Gift size={86} {...p} /> },
  { id: 'polish', label: 'Nagellack & Sticker', Icon: (p) => <Polish size={86} {...p} /> },
  { id: 'record', label: 'Plattenspieler', Icon: (p) => <Turntable size={86} {...p} /> },
]

export default function CarePackageDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  const [st, setSt] = useState(() => {
    try {
      return { opened: false, read: 0, ...JSON.parse(store().getItem(KEY) || '{}') }
    } catch {
      return { opened: false, read: 0 }
    }
  })
  useEffect(() => {
    try {
      store().setItem(KEY, JSON.stringify(st))
    } catch {
      /* egal */
    }
  }, [st])
  const [phase, setPhase] = useState(st.opened ? 'items' : 'box') // box | opening | items
  const [view, setView] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [onPlatter, setOnPlatter] = useState(false)
  const audio = useRef(null)

  // Song: eigenes Audio, Kalendermusik solange pausieren
  useEffect(() => {
    if (!audio.current) {
      const a = new Audio()
      a.preload = 'auto'
      a.loop = true
      a.src = SONG
      audio.current = a
    }
    const a = audio.current
    if (playing) {
      music.pauseForMedia()
      a.play().catch(() => setPlaying(false))
    } else if (!a.paused) {
      a.pause()
      music.resumeFromMedia()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])
  useEffect(
    () => () => {
      if (audio.current && !audio.current.paused) {
        audio.current.pause()
        music.resumeFromMedia()
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const openBox = () => {
    if (phase !== 'box') return
    haptic(25)
    setPhase('opening')
    setTimeout(() => {
      setPhase('items')
      setSt((o) => ({ ...o, opened: true }))
    }, 1500)
  }
  const top = isTestMode ? 44 : 0

  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] overflow-hidden bg-[#0b0b0c] text-white" style={{ top, fontFamily: SF, WebkitFontSmoothing: 'antialiased' }}>
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(90% 60% at 50% 42%, rgba(255,255,255,.07), transparent 70%)' }} />
      <button type="button" aria-label="Schließen" onClick={() => navigate('/')} className="absolute right-4 top-[max(14px,env(safe-area-inset-top))] z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
        <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
      </button>

      {/* Paket */}
      <AnimatePresence>
        {phase !== 'items' && (
          <motion.div key="box" exit={{ opacity: 0, y: 60, scale: 0.9 }} transition={{ duration: 0.5 }} className="absolute inset-0 flex flex-col items-center justify-center px-8">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6 text-center">
              <div className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/45">Türchen 19</div>
              <div className="mt-1 text-[30px] font-bold tracking-[-0.02em]">You’ve got mail</div>
            </motion.div>
            <motion.button
              type="button"
              aria-label="Paket öffnen"
              onClick={openBox}
              initial={{ opacity: 0, y: 30, scale: 0.94 }}
              animate={phase === 'box' ? { opacity: 1, y: [0, -6, 0], scale: 1 } : { opacity: 1, y: 0, scale: 1.04 }}
              transition={phase === 'box' ? { y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }, default: { duration: 0.8 } } : { duration: 0.4 }}
              className="w-[min(82vw,340px)]"
            >
              <Box open={phase === 'opening'} />
            </motion.button>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: phase === 'box' ? 0.6 : 0 }} transition={{ delay: 0.8 }} className="mt-8 font-mono text-[15px] tracking-[0.2em]">
              tap to open
            </motion.div>
            {/* Sachen fliegen raus */}
            {phase === 'opening' &&
              ITEMS.map((it, i) => (
                <motion.div
                  key={it.id}
                  className="pointer-events-none absolute left-1/2 top-1/2 -ml-[43px] -mt-[43px]"
                  initial={{ y: 0, x: 0, scale: 0.3, opacity: 0 }}
                  animate={{ y: [0, -220 - (i % 2) * 30, -120], x: [0, (i - 1.5) * 70, (i - 1.5) * 85], scale: [0.3, 1, 0.9], opacity: [0, 1, 1], rotate: [0, (i - 1.5) * 12, 0] }}
                  transition={{ duration: 1.2, delay: 0.35 + i * 0.12, ease: 'easeOut' }}
                >
                  <it.Icon />
                </motion.div>
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inhalt */}
      {phase === 'items' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
            <div className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/45">Im Paket</div>
            <div className="mt-1 text-[28px] font-bold tracking-[-0.02em]">Für dich, Angelina</div>
          </motion.div>
          <div className="grid w-full max-w-[380px] grid-cols-2 gap-3">
            {ITEMS.map((it, i) => (
              <motion.button
                key={it.id}
                type="button"
                onClick={() => (haptic(10), setView(it.id))}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 260, damping: 22 }}
                whileTap={{ scale: 0.96 }}
                className="flex aspect-square flex-col items-center justify-center rounded-[26px] bg-white/[.06] ring-1 ring-white/[.08]"
              >
                <it.Icon playing={it.id === 'record' && playing} onPlatter={it.id === 'record' && onPlatter} notesLeft={Math.max(1, NOTES.length - st.read)} />
                <span className="mt-1.5 text-[14px] font-semibold text-white/85">{it.label}</span>
              </motion.button>
            ))}
          </div>
          {playing && !view && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 flex items-center gap-2 text-[13px] text-white/50">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: RED }} /> Roar läuft
            </motion.div>
          )}
        </div>
      )}

      {/* Detail */}
      <AnimatePresence>
        {view && (
          <motion.div key={view} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.3 }} className="absolute inset-0 z-10 flex flex-col bg-[#0b0b0c]">
            <div className="flex h-14 shrink-0 items-center px-2 pt-[env(safe-area-inset-top)]">
              <button type="button" onClick={() => setView(null)} className="flex items-center text-[17px] text-white/80">
                <ChevronLeft className="h-6 w-6" strokeWidth={2.4} /> Paket
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center px-6 pb-16">
              {view === 'jar' && <JarView st={st} setSt={setSt} />}
              {view === 'gift' && <GiftView />}
              {view === 'polish' && <PolishView />}
              {view === 'record' && <RecordView playing={playing} setPlaying={setPlaying} onPlatter={onPlatter} setOnPlatter={setOnPlatter} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
