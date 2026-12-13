import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, animate, Reorder, useDragControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Building2, Palmtree, UtensilsCrossed, Heart, Home, Send, RotateCcw, Copy, ChevronLeft, GripVertical } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Türchen: Ranking-Duell – eigene Bühne, Drag & Drop, Angelina rankt sich selbst und schätzt Maxi,
 * Abgleich mit Maxis fest hinterlegten Rankings.
 */

const LOOP = './media/music/ranking-loop.mp3'
const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'

export const CATS = [
  { id: 'city', title: 'Städte', icon: Building2, options: ['New York City', 'Paris', 'Berlin', 'Amsterdam', 'London'] },
  { id: 'trip', title: 'Urlaubsorte', icon: Palmtree, options: ['Süditalien / Küste', 'Florida & Strand', 'Alpen / Berge', 'Nordsee / Küste', 'Großstadt-Trip'] },
  { id: 'food', title: 'Lieblingsessen', icon: UtensilsCrossed, options: ['Pasta / Italienisch', 'Burger & Pommes', 'Sushi / Asiatisch', 'Steak / Grill', 'Pizza & Brot'] },
  { id: 'date', title: 'Dates', icon: Heart, options: ['Kino-Date', 'Essen gehen', 'Zusammen kochen & Film gucken', 'Gym-Date', 'Shopping-Date'] },
  {
    id: 'house',
    title: 'Traumhäuser',
    icon: Home,
    options: ['Moderner Kubus', 'Chalet mit Bergblick', 'Klassisches Landhaus', 'Altbau-Villa', 'Prunkvilla mit Türmchen'],
    images: ['./media/ranking/house1.jpg', './media/ranking/house2.jpg', './media/ranking/house3.jpg', './media/ranking/house4.jpg', './media/ranking/house5.jpg'],
  },
]

// Maxis Rankings (Indizes der Optionen, Platz 1 zuerst). Über #/maxi-ranking erstellen und hier eintragen.
const MAXI = {
  self: { city: [0, 2, 3, 1, 4], trip: [1, 0, 4, 2, 3], food: [4, 3, 0, 1, 2], date: [0, 2, 1, 3, 4], house: [0, 2, 4, 3, 1] },
  guess: { city: [0, 3, 2, 1, 4], trip: [1, 0, 3, 4, 2], food: [0, 2, 4, 1, 3], date: [0, 1, 2, 4, 3], house: [2, 4, 0, 1, 3] },
}

const KEY = isTestMode ? 'ranking-duel-test-v3' : 'ranking-duel-v3'
const AVATAR = { her: './media/ranking/angelina.png', him: './media/ranking/maxi.png' }
const store = () => (isTestMode ? sessionStorage : localStorage)
const identity = () => [0, 1, 2, 3, 4]

// Ähnlichkeit zweier Ranglisten: 1 = identisch, 0 = komplett umgedreht
export function similarity(a, b) {
  const pos = (arr) => {
    const p = []
    arr.forEach((opt, i) => (p[opt] = i))
    return p
  }
  const pa = pos(a)
  const pb = pos(b)
  let d = 0
  for (let k = 0; k < 5; k++) d += Math.abs(pa[k] - pb[k])
  return 1 - d / 12
}

// ───────────── Häuser (Zeichnungen als Fallback) ─────────────
function HouseArt({ i }) {
  const ink = { stroke: '#2b2d42', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg viewBox="0 0 64 48" className="h-full w-full" aria-hidden="true">
      {i === 0 && (
        <>
          <rect width="64" height="48" fill="#dff3ff" />
          <rect x="6" y="16" width="30" height="18" fill="#fff" {...ink} />
          <rect x="30" y="8" width="26" height="14" fill="#f4f1ea" {...ink} />
          <rect x="10" y="20" width="10" height="9" fill="#9fd8ff" {...ink} />
          <rect x="34" y="11" width="16" height="7" fill="#9fd8ff" {...ink} />
          <rect x="0" y="34" width="64" height="14" fill="#cfe9c8" />
          <rect x="30" y="37" width="28" height="7" rx="1.5" fill="#4fc3f7" {...ink} />
          <path d="M34 40 h6 M44 41 h7" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
      {i === 1 && (
        <>
          <rect width="64" height="48" fill="#e9f1ff" />
          <path d="M0 30 L14 12 L24 24 L36 8 L52 26 L64 16 V48 H0Z" fill="#c9d6ea" />
          <path d="M12 15 L14 12 L16 15 M34 11 L36 8 L38 11" stroke="#fff" strokeWidth="2" fill="none" />
          <rect x="0" y="38" width="64" height="10" fill="#fff" />
          <path d="M18 24 L32 12 L46 24" fill="#7a4a2a" {...ink} />
          <rect x="21" y="24" width="22" height="16" fill="#b5784a" {...ink} />
          <path d="M21 28 H43 M21 32 H43 M21 36 H43" stroke="#8a5a36" strokeWidth="0.8" />
          <rect x="29" y="30" width="6" height="10" fill="#5a3418" {...ink} />
          <path d="M18 24 L32 12 L46 24" fill="none" stroke="#fff" strokeWidth="1.5" />
        </>
      )}
      {i === 2 && (
        <>
          <rect width="64" height="48" fill="#fff1d6" />
          <circle cx="52" cy="10" r="5" fill="#ffc94d" />
          <rect x="0" y="34" width="64" height="14" fill="#4fc3f7" />
          <path d="M0 37 q4 -2 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="#fff" strokeWidth="1.2" />
          <rect x="0" y="30" width="40" height="6" fill="#f3dca8" />
          <path d="M10 18 L24 9 L38 18" fill="#ff8fab" {...ink} />
          <rect x="12" y="18" width="24" height="12" fill="#fff" {...ink} />
          <rect x="16" y="21" width="6" height="5" fill="#9fd8ff" {...ink} />
          <rect x="26" y="21" width="6" height="9" fill="#8fd3c9" {...ink} />
          <path d="M14 30 V34 M34 30 V34" {...ink} />
        </>
      )}
      {i === 3 && (
        <>
          <rect width="64" height="48" fill="#e8e4f7" />
          <rect x="4" y="18" width="12" height="30" fill="#b9b1d6" />
          <rect x="46" y="12" width="14" height="36" fill="#b9b1d6" />
          <rect x="18" y="6" width="26" height="42" fill="#3d3a55" {...ink} />
          {[0, 1, 2, 3].map((r) =>
            [0, 1].map((c) => <rect key={`${r}${c}`} x={21 + c * 11} y={10 + r * 9} width="9" height="6" fill={r === 1 && c === 0 ? '#ffd56a' : '#9fd8ff'} />),
          )}
          <rect x="27" y="42" width="8" height="6" fill="#2b2d42" />
        </>
      )}
      {i === 4 && (
        <>
          <rect width="64" height="48" fill="#e6f7ff" />
          <rect x="0" y="34" width="64" height="14" fill="#8fd58f" />
          <path d="M8 22 L22 10 L36 22" fill="#e85d5d" {...ink} />
          <rect x="10" y="22" width="24" height="14" fill="#fff6e0" {...ink} />
          <rect x="14" y="25" width="6" height="5" fill="#9fd8ff" {...ink} />
          <rect x="24" y="27" width="6" height="9" fill="#a0673a" {...ink} />
          <rect x="34" y="31" width="12" height="5" fill="#d9b48a" {...ink} />
          <circle cx="52" cy="22" r="8" fill="#4caf50" {...ink} />
          <rect x="51" y="28" width="2.5" height="8" fill="#7a4a2a" />
          <circle cx="6" cy="38" r="1.6" fill="#ff8fab" />
          <circle cx="40" cy="40" r="1.6" fill="#ffd56a" />
          <circle cx="58" cy="41" r="1.6" fill="#ff8fab" />
        </>
      )}
    </svg>
  )
}

function Thumb({ cat, opt }) {
  const [ok, setOk] = useState(true)
  const src = cat.images?.[opt]
  return (
    <div className="h-10 w-14 shrink-0 overflow-hidden rounded-[8px] border border-white/30 bg-white">
      {src && ok ? <img src={src} alt="" draggable={false} className="h-full w-full object-cover" onError={() => setOk(false)} /> : <HouseArt i={opt} />}
    </div>
  )
}

// ───────────── Drag & Drop-Liste ─────────────
const THEME = {
  self: { a: '#ff6f91', b: '#ffb3c6', soft: 'rgba(255,111,145,0.16)', label: 'Dein Ranking', who: 'DU' },
  guess: { a: '#2ec4b6', b: '#9cefe8', soft: 'rgba(46,196,182,0.16)', label: 'Maxis Ranking', who: 'MAXI' },
}

function Row({ opt, i, cat, th }) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={opt}
      dragListener={false}
      dragControls={controls}
      onPointerDown={(e) => {
        e.preventDefault()
        controls.start(e)
        navigator.vibrate?.(8)
      }}
      whileDrag={{ scale: 1.04, boxShadow: '0 12px 28px rgba(0,0,0,0.45)', zIndex: 5 }}
      className="relative flex h-[54px] cursor-grab touch-none select-none items-center gap-2.5 rounded-[14px] border border-white/12 bg-white/[0.07] px-2.5 backdrop-blur active:cursor-grabbing"
      style={{ WebkitUserSelect: 'none' }}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[15px] font-black text-white" style={{ background: i === 0 ? `linear-gradient(135deg, ${th.a}, ${th.b})` : 'rgba(255,255,255,0.12)' }}>
        {i + 1}
      </div>
      {cat.images && <Thumb cat={cat} opt={opt} />}
      <div className="min-w-0 flex-1 truncate text-[14.5px] font-bold text-white">{cat.options[opt]}</div>
      <GripVertical className="h-5 w-5 shrink-0 text-white/40" />
    </Reorder.Item>
  )
}

export function DragList({ cat, order, onChange, mode = 'self' }) {
  const th = THEME[mode]
  return (
    <div>
      <div className="mb-1.5 flex justify-between px-1 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-white/45">
        <span style={{ color: th.b }}>Am besten</span>
      </div>
      <Reorder.Group axis="y" values={order} onReorder={onChange} className="space-y-2">
        {order.map((opt, i) => (
          <Row key={opt} opt={opt} i={i} cat={cat} th={th} />
        ))}
      </Reorder.Group>
      <div className="mt-1.5 px-1 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-white/35">Am wenigsten</div>
    </div>
  )
}

// ───────────── hochzählende Zahl ─────────────
function CountUp({ to, delay = 0 }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const c = animate(0, to, { duration: 1.5, delay, ease: [0.2, 0.7, 0.2, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [to, delay])
  return <>{v}</>
}

const STAGE_BG = 'radial-gradient(130% 60% at 50% 105%, rgba(255,150,110,0.35) 0%, transparent 60%), radial-gradient(120% 70% at 50% 0%, #3d1d4f 0%, #1c1033 55%, #0d0819 100%)'
const GOLD = 'linear-gradient(180deg,#ffe1a8,#ffa86b)'

// ───────────── Türchen ─────────────
const freshState = () => ({ step: -1, self: Object.fromEntries(CATS.map((c) => [c.id, identity()])), guess: Object.fromEntries(CATS.map((c) => [c.id, identity()])), done: false, sent: false })

export default function RankingDuelDoor({ door }) {
  const navigate = useNavigate()
  const music = useMusic()
  const loopRef = useRef(null)
  // eigene Musik für dieses Türchen, beim Verlassen zurück zur Weihnachtsmusik
  useEffect(
    () => () => {
      loopRef.current?.pause()
      music.resumeFromMedia()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const startLoop = () => {
    if (loopRef.current) return
    music.play()
    music.pauseForMedia()
    const a = new Audio(LOOP)
    a.loop = true
    loopRef.current = a
    a.play().catch(() => {
      loopRef.current = null
    })
  }
  const [st, setSt] = useState(() => {
    try {
      return { ...freshState(), ...JSON.parse(store().getItem(KEY) || '{}') }
    } catch {
      return freshState()
    }
  })
  const [phase, setPhase] = useState(st.done ? 'result' : st.step >= 0 ? 'play' : 'intro') // intro | play | switch | sync | result
  const [sending, setSending] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    try {
      store().setItem(KEY, JSON.stringify(st))
    } catch {
      /* egal */
    }
  }, [st])

  const total = CATS.length * 2
  const ci = Math.max(0, Math.floor(st.step / 2))
  const cat = CATS[ci]
  const mode = st.step % 2 === 1 ? 'guess' : 'self'
  const th = THEME[mode]

  const scores = useMemo(() => {
    const per = CATS.map((c) => ({ id: c.id, her: similarity(st.guess[c.id], MAXI.self[c.id]), maxi: similarity(MAXI.guess[c.id], st.self[c.id]) }))
    const avg = (k) => Math.round((per.reduce((s, p) => s + p[k], 0) / per.length) * 100)
    const her = avg('her')
    const maxi = avg('maxi')
    return { per, her, maxi, total: Math.round((her + maxi) / 2) }
  }, [st.self, st.guess])
  const winner = scores.her > scores.maxi ? 'Du kennst Maxi besser!' : scores.maxi > scores.her ? 'Maxi kennt dich besser!' : 'Unentschieden!'

  const next = () => {
    navigator.vibrate?.(15)
    if (st.step + 1 >= total) {
      setSt((o) => ({ ...o, done: true }))
      setPhase('sync')
      setTimeout(() => setPhase('result'), 2400)
      return
    }
    const goingToGuess = st.step % 2 === 0
    setSt((o) => ({ ...o, step: o.step + 1 }))
    if (goingToGuess) {
      setPhase('switch')
      setTimeout(() => setPhase('play'), 1300)
    }
  }

  useEffect(() => {
    if (phase !== 'result' || scores.total < 70) return undefined
    const id = setTimeout(() => {
      const colors = ['#ff6f91', '#2ec4b6', '#ffc387', '#ffffff']
      confetti({ particleCount: 150, spread: 110, origin: { y: 0.35 }, colors, zIndex: 9999 })
    }, 1600)
    return () => clearTimeout(id)
  }, [phase, scores.total])

  const send = async () => {
    if (sending) return
    setSending(true)
    const lines = CATS.map((c) => {
      const p = scores.per.find((x) => x.id === c.id)
      return `${c.title}: ihre #1 ${c.options[st.self[c.id][0]]} · tippt bei dir #1 ${c.options[st.guess[c.id][0]]} · ${Math.round(p.her * 100)} % / ${Math.round(p.maxi * 100)} %`
    })
    const body = `Gesamt-Match: ${scores.total} %\nAngelina kennt Maxi: ${scores.her} %\nMaxi kennt Angelina: ${scores.maxi} %\n${winner}\n\n${lines.join('\n')}`
    try {
      await fetch(`${NTFY}?title=${encodeURIComponent('Ranking-Duell: Ergebnis von Angelina')}&tags=trophy`, { method: 'POST', body })
      setSt((o) => ({ ...o, sent: true }))
      setToast('Gesendet!')
    } catch {
      setToast('Hat nicht geklappt – nochmal versuchen.')
    } finally {
      setSending(false)
      setTimeout(() => setToast(''), 2600)
    }
  }

  return (
    <DoorLayout door={door}>
      <motion.div
        className="fixed inset-0 z-[70] flex flex-col overflow-hidden text-white"
        style={{ background: STAGE_BG }}
        initial={{ clipPath: 'circle(0% at 50% 50%)' }}
        animate={{ clipPath: 'circle(150% at 50% 50%)' }}
        transition={{ duration: 0.8, ease: [0.6, 0, 0.3, 1] }}
        onClickCapture={startLoop}
      >
        {/* Lichtkegel */}
        <motion.div className="pointer-events-none absolute -left-1/3 top-0 h-[70%] w-[90%] origin-top rotate-[-18deg] bg-[linear-gradient(180deg,rgba(255,111,145,0.2),transparent)] blur-2xl" animate={{ rotate: [-24, -12, -24] }} transition={{ duration: 7, repeat: Infinity }} />
        <motion.div className="pointer-events-none absolute -right-1/3 top-0 h-[70%] w-[90%] origin-top rotate-[18deg] bg-[linear-gradient(180deg,rgba(46,196,182,0.18),transparent)] blur-2xl" animate={{ rotate: [24, 12, 24] }} transition={{ duration: 7, repeat: Infinity }} />

        <div className={`relative z-[1] mx-auto flex w-full max-w-[440px] items-center justify-between px-4 ${isTestMode ? 'pt-[50px]' : 'pt-[max(12px,env(safe-area-inset-top))]'}`}>
          <button type="button" onClick={() => navigate('/')} className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[12.5px] font-bold text-white/85">
            <ChevronLeft className="h-4 w-4" /> Winterwelt
          </button>
          <div className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-white/50">Türchen {door.day}</div>
        </div>

        <div className="relative z-[1] mx-auto flex w-full max-w-[440px] flex-1 flex-col overflow-y-auto px-4 pb-6">
          <AnimatePresence mode="wait">
            {/* ── Intro ── */}
            {phase === 'intro' && (
              <motion.div key="intro" className="flex flex-1 flex-col items-center justify-center text-center" exit={{ opacity: 0, scale: 0.9 }}>
                <motion.div className="bg-clip-text text-[13px] font-black uppercase tracking-[0.42em] text-transparent" style={{ backgroundImage: GOLD }} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                  Das große Ranking-Duell
                </motion.div>
                <motion.div className="mt-3 text-[50px] font-black leading-[0.92] tracking-tight" initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.7, type: 'spring', stiffness: 200, damping: 14 }}>
                  WER KENNT
                  <br />
                  <span className="bg-[linear-gradient(90deg,#ff6f91,#2ec4b6)] bg-clip-text text-transparent">WEN BESSER?</span>
                </motion.div>
                <div className="relative mt-9 flex w-full items-center justify-between">
                  <motion.div className="flex flex-col items-center" initial={{ x: -160 }} animate={{ x: 0 }} transition={{ delay: 1.1, type: 'spring', stiffness: 120, damping: 12 }}>
                    <img src={AVATAR.her} alt="Angelina" className="h-24 w-24 rounded-full" style={{ boxShadow: '0 0 0 4px #ff6f91, 0 0 30px rgba(255,111,145,0.6)' }} />
                    <div className="mt-2 text-[14px] font-black">Angelina</div>
                  </motion.div>
                  <motion.div className="text-[30px] font-black italic text-white/90" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 1.5, type: 'spring', stiffness: 300, damping: 10 }}>
                    VS
                  </motion.div>
                  <motion.div className="flex flex-col items-center" initial={{ x: 160 }} animate={{ x: 0 }} transition={{ delay: 1.1, type: 'spring', stiffness: 120, damping: 12 }}>
                    <img src={AVATAR.him} alt="Maxi" className="h-24 w-24 rounded-full" style={{ boxShadow: '0 0 0 4px #2ec4b6, 0 0 30px rgba(46,196,182,0.6)' }} />
                    <div className="mt-2 text-[14px] font-black">Maxi</div>
                  </motion.div>
                </div>
                <motion.div className="mt-9 text-[16px] font-semibold leading-snug text-white/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }}>
                  Ranke 5 Kategorien für dich –
                  <br />
                  und tipp, wie Maxi rankt.
                </motion.div>
                <motion.button
                  type="button"
                  onClick={() => {
                    setSt((o) => ({ ...o, step: 0 }))
                    setPhase('play')
                  }}
                  className="mt-7 rounded-full px-10 py-3.5 text-[18px] font-black text-white shadow-[0_8px_24px_rgba(255,111,145,0.35)]"
                  style={{ background: 'linear-gradient(90deg,#ff6f91,#2ec4b6)' }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, scale: [1, 1.05, 1] }}
                  transition={{ opacity: { delay: 2.2 }, y: { delay: 2.2 }, scale: { delay: 2.6, duration: 1.4, repeat: Infinity } }}
                  whileTap={{ scale: 0.94 }}
                >
                  Los geht's
                </motion.button>
              </motion.div>
            )}

            {/* ── Wechsel: jetzt Maxi ── */}
            {phase === 'switch' && (
              <motion.div key={`sw${st.step}`} className="flex flex-1 flex-col items-center justify-center text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.img src={AVATAR.him} alt="Maxi" className="h-28 w-28 rounded-full" style={{ boxShadow: '0 0 0 4px #2ec4b6, 0 0 34px rgba(46,196,182,0.6)' }} initial={{ rotateY: 180, scale: 0.6 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 12 }} />
                <motion.div className="mt-5 text-[26px] font-black leading-tight" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}>
                  Und wie rankt Maxi?
                </motion.div>
                <div className="mt-1 text-[14px] font-semibold text-white/60">{cat.title}</div>
              </motion.div>
            )}

            {/* ── Ranken ── */}
            {phase === 'play' && st.step >= 0 && (
              <motion.div key={`p${st.step}`} className="flex flex-1 flex-col pt-4" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.22 }}>
                <div className="flex gap-1">
                  {CATS.map((c, k) => (
                    <div key={c.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
                      <div className="h-full rounded-full" style={{ width: k < ci ? '100%' : k === ci ? (mode === 'guess' ? '100%' : '50%') : '0%', background: 'linear-gradient(90deg,#ff6f91,#2ec4b6)' }} />
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-center text-[10.5px] font-black uppercase tracking-[0.3em] text-transparent bg-clip-text" style={{ backgroundImage: GOLD }}>
                  Wer kennt wen besser?
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[12px]" style={{ background: th.soft }}>
                    <cat.icon className="h-5 w-5" style={{ color: th.b }} strokeWidth={2.4} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/45">
                      {ci + 1}/5 · {cat.title}
                    </div>
                    <div className="text-[21px] font-black leading-tight">{mode === 'self' ? 'Wie rankst du?' : 'Wie rankt Maxi?'}</div>
                  </div>
                  <div className="rounded-full px-3 py-1 text-[11px] font-black tracking-[0.15em]" style={{ background: `linear-gradient(135deg, ${th.a}, ${th.b})` }}>
                    {th.who}
                  </div>
                </div>
                <div className="mt-1 text-[12.5px] font-semibold text-white/45">Zum Sortieren ziehen</div>
                <div className="mt-3">
                  <DragList cat={cat} mode={mode} order={st[mode][cat.id]} onChange={(o) => setSt((old) => ({ ...old, [mode]: { ...old[mode], [cat.id]: o } }))} />
                </div>
                <div className="mt-auto flex gap-2 pt-5">
                  {st.step > 0 && (
                    <button type="button" onClick={() => setSt((o) => ({ ...o, step: o.step - 1 }))} className="flex w-12 items-center justify-center rounded-[14px] bg-white/10" aria-label="Zurück">
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  )}
                  <motion.button type="button" onClick={next} whileTap={{ scale: 0.96 }} className="flex-1 rounded-[14px] py-3.5 text-[16px] font-black" style={{ background: `linear-gradient(135deg, ${th.a}, ${th.b})` }}>
                    {st.step + 1 >= total ? 'Auswerten' : mode === 'self' ? 'Weiter' : 'Nächste Kategorie'}
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* ── Abgleich ── */}
            {phase === 'sync' && (
              <motion.div key="sync" className="flex flex-1 flex-col items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="relative h-28 w-64">
                  <motion.img src={AVATAR.her} alt="" className="absolute left-0 top-0 h-28 w-28 rounded-full" style={{ boxShadow: '0 0 0 4px #ff6f91' }} animate={{ x: [0, 60, 40] }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
                  <motion.img src={AVATAR.him} alt="" className="absolute right-0 top-0 h-28 w-28 rounded-full" style={{ boxShadow: '0 0 0 4px #2ec4b6' }} animate={{ x: [0, -60, -40] }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
                  <motion.svg viewBox="0 0 40 36" className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 1.2, duration: 0.5 }}>
                    <path d="M20 34 C4 22 0 14 4 8 C8 2 16 3 20 10 C24 3 32 2 36 8 C40 14 36 22 20 34 Z" fill="#ff6f91" stroke="#fff" strokeWidth="2.5" />
                  </motion.svg>
                </div>
                <div className="mt-6 text-[20px] font-black">Abgleich läuft …</div>
              </motion.div>
            )}

            {/* ── Ergebnis ── */}
            {phase === 'result' && (
              <motion.div key="res" className="pt-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <div className="text-center text-[11px] font-black uppercase tracking-[0.32em] text-transparent bg-clip-text" style={{ backgroundImage: GOLD }}>
                  Wer kennt wen besser?
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[
                    ['Angelina', 'kennt Maxi', scores.her, THEME.self, scores.her > scores.maxi],
                    ['Maxi', 'kennt Angelina', scores.maxi, THEME.guess, scores.maxi > scores.her],
                  ].map(([n, sub, v, t, win], k) => (
                    <motion.div key={n} className="relative flex flex-col items-center rounded-[22px] bg-white/[0.06] px-2 pb-4 pt-7" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + k * 0.12 }}>
                      {win && (
                        <motion.svg viewBox="0 0 48 32" className="absolute -top-5 h-9 w-12" initial={{ y: -30, opacity: 0, rotate: -15 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ delay: 1.9, type: 'spring', stiffness: 260, damping: 11 }} aria-hidden="true">
                          <path d="M4 28 L2 8 L14 18 L24 3 L34 18 L46 8 L44 28 Z" fill="url(#rd-gold)" stroke="#8a5a00" strokeWidth="1.6" strokeLinejoin="round" />
                          <defs>
                            <linearGradient id="rd-gold" x1="0" x2="0" y1="0" y2="1">
                              <stop offset="0" stopColor="#ffe1a8" />
                              <stop offset="1" stopColor="#ffa86b" />
                            </linearGradient>
                          </defs>
                          <circle cx="24" cy="5" r="2.4" fill="#fff6c7" />
                        </motion.svg>
                      )}
                      <img src={n === 'Angelina' ? AVATAR.her : AVATAR.him} alt={n} className="h-16 w-16 rounded-full" style={{ boxShadow: win ? `0 0 0 3px #ffc387, 0 0 26px ${t.a}` : `0 0 0 3px ${t.a}` }} />
                      <div className="mt-1.5 text-[14px] font-black">{n}</div>
                      <div className="text-[12px] font-bold text-white/55">{sub}</div>
                      <div className="text-[44px] font-black leading-none" style={{ color: t.b }}>
                        <CountUp to={v} delay={0.3 + k * 0.15} />
                        <span className="text-[22px]">%</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
                {/* Tauziehen */}
                <div className="relative mt-5 h-4 rounded-full" style={{ background: 'linear-gradient(90deg,#ff6f91,rgba(255,255,255,0.12) 50%,#2ec4b6)' }}>
                  <motion.div className="absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white" style={{ background: GOLD }} initial={{ left: '50%' }} animate={{ left: `${Math.max(6, Math.min(94, 50 - (scores.her - scores.maxi) * 1.2))}%` }} transition={{ delay: 1.2, duration: 1, type: 'spring', stiffness: 80, damping: 9 }} />
                </div>
                <motion.div className="mt-4 text-center text-[24px] font-black" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.8, type: 'spring' }}>
                  {winner}
                </motion.div>
                <div className="mt-1 text-center text-[13px] font-bold text-white/50">
                  Gesamt-Match <CountUp to={scores.total} delay={0.5} /> %
                </div>
                <div className="mt-4 space-y-1.5">
                  {CATS.map((c) => {
                    const p = scores.per.find((x) => x.id === c.id)
                    return (
                      <div key={c.id} className="flex items-center gap-2.5 rounded-[12px] bg-white/[0.05] px-3 py-2 text-[13px]">
                        <c.icon className="h-4 w-4 shrink-0 text-white/60" />
                        <div className="min-w-0 flex-1 truncate font-bold">{c.title}</div>
                        <div className="font-black" style={{ color: THEME.self.b }}>
                          {Math.round(p.her * 100)}
                        </div>
                        <div className="text-white/30">·</div>
                        <div className="font-black" style={{ color: THEME.guess.b }}>
                          {Math.round(p.maxi * 100)}
                        </div>
                      </div>
                    )
                  })}
                </div>
                <button type="button" onClick={send} disabled={sending} className="mt-5 flex w-full items-center justify-center gap-2 rounded-[14px] py-3.5 text-[16px] font-black disabled:opacity-60" style={{ background: 'linear-gradient(90deg,#ff6f91,#2ec4b6)' }}>
                  <Send className="h-5 w-5" /> {sending ? 'Senden …' : st.sent ? 'Nochmal senden' : 'Ergebnis an Maxi senden'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSt(freshState())
                    setPhase('intro')
                  }}
                  className="mx-auto mt-3 flex items-center gap-1.5 text-[12.5px] font-bold text-white/45"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Nochmal spielen
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div key="t" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} className="fixed bottom-6 left-0 right-0 z-[90] mx-auto w-fit rounded-full bg-white px-5 py-2 text-[14px] font-black text-[#160d33]">
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </DoorLayout>
  )
}

// ───────────── Maxis Seite: eigene Rankings erstellen (#/maxi-ranking) ─────────────
export function MaxiRanking() {
  const navigate = useNavigate()
  const [data, setData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('maxi-ranking-v2') || 'null') || { self: { ...MAXI.self }, guess: { ...MAXI.guess } }
    } catch {
      return { self: { ...MAXI.self }, guess: { ...MAXI.guess } }
    }
  })
  const [tab, setTab] = useState('self')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem('maxi-ranking-v2', JSON.stringify(data))
    } catch {
      /* egal */
    }
  }, [data])
  const code = JSON.stringify(data)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      /* egal */
    }
  }
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto text-white" style={{ background: STAGE_BG }}>
      <div className="mx-auto w-full max-w-[440px] px-4 pb-16 pt-[max(14px,env(safe-area-inset-top))]">
        <button type="button" onClick={() => navigate('/')} className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[12.5px] font-bold">
          <ChevronLeft className="h-4 w-4" /> Kalender
        </button>
        <div className="mt-4 text-[30px] font-black leading-none">Maxis Rankings</div>
        <div className="mt-1 text-[13px] font-semibold text-white/60">Erst du, dann deine Schätzung für Angelina. Danach Code kopieren und Claude schicken.</div>
        <div className="mt-4 grid grid-cols-2 rounded-full bg-white/10 p-1 text-[13px] font-extrabold">
          {[
            ['self', 'Mein Ranking'],
            ['guess', 'Angelinas (geschätzt)'],
          ].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className="rounded-full py-1.5" style={tab === k ? { background: k === 'self' ? '#2ec4b6' : '#ff6f91' } : undefined}>
              {l}
            </button>
          ))}
        </div>
        {CATS.map((c) => (
          <div key={c.id} className="mt-5">
            <div className="mb-1 flex items-center gap-2 font-black">
              <c.icon className="h-5 w-5" /> {c.title}
            </div>
            <DragList cat={c} mode={tab === 'self' ? 'guess' : 'self'} order={data[tab][c.id]} onChange={(o) => setData((d) => ({ ...d, [tab]: { ...d[tab], [c.id]: o } }))} />
          </div>
        ))}
        <button type="button" onClick={copy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-[14px] py-3.5 text-[16px] font-black" style={{ background: 'linear-gradient(90deg,#ff6f91,#2ec4b6)' }}>
          <Copy className="h-5 w-5" /> {copied ? 'Kopiert!' : 'Code kopieren'}
        </button>
        <textarea readOnly value={code} className="mt-3 h-20 w-full rounded-[12px] bg-white/10 p-2 font-mono text-[11px] text-white/80" />
      </div>
    </div>
  )
}
