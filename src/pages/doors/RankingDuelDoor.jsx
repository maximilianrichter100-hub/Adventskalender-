import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, animate } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ChevronUp, ChevronDown, Building2, Palmtree, UtensilsCrossed, Coffee, Home, Send, RotateCcw, Copy, ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DoorLayout from '../DoorLayout'
import { isTestMode } from '../../lib/time'

/**
 * Türchen: 5x5 Ranking-Duell – Angelina rankt sich selbst und schätzt Maxi ein,
 * Abgleich mit Maxis fest hinterlegten Rankings.
 */

const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'

export const CATS = [
  { id: 'city', title: 'Städte', icon: Building2, options: ['New York City', 'London', 'Rom', 'Barcelona', 'München'] },
  { id: 'trip', title: 'Urlaubsorte', icon: Palmtree, options: ['Süditalien / Küste', 'Florida & Strand', 'Alpen / Berge', 'Nordsee / Küste', 'Großstadt-Trip'] },
  { id: 'food', title: 'Lieblingsessen', icon: UtensilsCrossed, options: ['Pasta / Italienisch', 'Burger & Pommes', 'Sushi / Asiatisch', 'Steak / Grill', 'Pizza & Brot'] },
  {
    id: 'sunday',
    title: 'Sunday Activities',
    icon: Coffee,
    options: ['Lange im Bett & gemütlich frühstücken', 'Spaziergang & Kaffee unterwegs', 'Zusammen kochen & entspannter Abend', 'Kleiner Ausflug in die Umgebung', 'Gar nichts planen & den Tag treiben lassen'],
  },
  {
    id: 'house',
    title: 'Traumhäuser',
    icon: Home,
    options: ['Moderne Villa mit Pool', 'Gemütliches Chalet in den Bergen', 'Helles Strandhaus am Meer', 'Stylisches Loft / Stadthaus', 'Haus mit großem Garten & Terrasse'],
    images: ['./media/house-villa.jpg', './media/house-chalet.jpg', './media/house-beach.jpg', './media/house-loft.jpg', './media/house-garden.jpg'],
  },
]

// Maxis Rankings (Indizes der Optionen, Platz 1 zuerst). Über #/maxi-ranking erstellen und hier eintragen.
const MAXI = {
  self: { city: [0, 2, 3, 1, 4], trip: [1, 0, 4, 2, 3], food: [4, 3, 0, 1, 2], sunday: [0, 2, 1, 3, 4], house: [0, 2, 4, 3, 1] },
  guess: { city: [0, 3, 2, 1, 4], trip: [1, 0, 3, 4, 2], food: [0, 2, 4, 1, 3], sunday: [0, 1, 2, 4, 3], house: [2, 4, 0, 1, 3] },
}

const KEY = isTestMode ? 'ranking-duel-test' : 'ranking-duel-v1'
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

function HouseThumb({ cat, opt }) {
  const [ok, setOk] = useState(true)
  const src = cat.images?.[opt]
  return (
    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-[8px] border-2 border-ink bg-white">
      {src && ok ? <img src={src} alt="" className="h-full w-full object-cover" onError={() => setOk(false)} /> : <HouseArt i={opt} />}
    </div>
  )
}

// ───────────── Rangliste mit Pfeilen ─────────────
export function RankList({ cat, order, onChange }) {
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j > 4) return
    const o = [...order]
    ;[o[i], o[j]] = [o[j], o[i]]
    navigator.vibrate?.(8)
    onChange(o)
  }
  return (
    <div className="space-y-2">
      {order.map((opt, i) => (
        <motion.div
          key={opt}
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
          className={`flex items-center gap-2.5 rounded-[16px] border-2 border-ink bg-white px-2.5 py-2 shadow-[2px_3px_0_rgb(var(--ink-rgb))] ${i === 0 ? 'bg-[#fff6d8]' : ''}`}
        >
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink text-[15px] font-extrabold text-ink ${i === 0 ? 'bg-[#ffd56a]' : i === 4 ? 'bg-[#e9e4f5]' : 'bg-white'}`}>{i + 1}</div>
          {cat.images && <HouseThumb cat={cat} opt={opt} />}
          <div className="min-w-0 flex-1">
            <div className="text-[14.5px] font-extrabold leading-tight text-ink">{cat.options[opt]}</div>
            {i === 0 && <div className="text-[11px] font-bold uppercase tracking-wider text-[#d98a00]">#1 Am besten</div>}
            {i === 4 && <div className="text-[11px] font-bold uppercase tracking-wider text-ink/45">#5 Am wenigsten gut</div>}
          </div>
          <div className="flex flex-col gap-1">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="flex h-8 w-9 items-center justify-center rounded-[10px] border-2 border-ink bg-white text-ink active:translate-y-[1px] disabled:opacity-25" aria-label="Nach oben">
              <ChevronUp className="h-5 w-5" strokeWidth={2.8} />
            </button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === 4} className="flex h-8 w-9 items-center justify-center rounded-[10px] border-2 border-ink bg-white text-ink active:translate-y-[1px] disabled:opacity-25" aria-label="Nach unten">
              <ChevronDown className="h-5 w-5" strokeWidth={2.8} />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ───────────── hochzählende Zahl ─────────────
function CountUp({ to, delay = 0 }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const c = animate(0, to, { duration: 1.6, delay, ease: [0.2, 0.7, 0.2, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [to, delay])
  return <>{v}</>
}

function Bar({ label, value, color, delay }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div className="text-[14px] font-extrabold text-ink">{label}</div>
        <div className="font-hand text-[30px] font-bold leading-none text-ink">
          <CountUp to={value} delay={delay} /> %
        </div>
      </div>
      <div className="mt-1 h-4 overflow-hidden rounded-full border-2 border-ink bg-white">
        <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1.6, delay, ease: [0.2, 0.7, 0.2, 1] }} />
      </div>
    </div>
  )
}

// ───────────── Türchen ─────────────
const freshState = () => ({ step: -1, self: Object.fromEntries(CATS.map((c) => [c.id, identity()])), guess: Object.fromEntries(CATS.map((c) => [c.id, identity()])), done: false, sent: false })

export default function RankingDuelDoor({ door }) {
  const [st, setSt] = useState(() => {
    try {
      return { ...freshState(), ...JSON.parse(store().getItem(KEY) || '{}') }
    } catch {
      return freshState()
    }
  })
  const [phase, setPhase] = useState(st.done ? 'result' : 'play') // play | sync | result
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
  const cat = st.step >= 0 ? CATS[Math.floor(st.step / 2)] : null
  const isGuess = st.step % 2 === 1

  const scores = useMemo(() => {
    const per = CATS.map((c) => ({
      id: c.id,
      herKnows: similarity(st.guess[c.id], MAXI.self[c.id]),
      maxiKnows: similarity(MAXI.guess[c.id], st.self[c.id]),
      taste: similarity(st.self[c.id], MAXI.self[c.id]),
    }))
    const avg = (k) => Math.round((per.reduce((s, p) => s + p[k], 0) / per.length) * 100)
    const her = avg('herKnows')
    const maxi = avg('maxiKnows')
    return { per, her, maxi, total: Math.round((her + maxi) / 2), taste: avg('taste') }
  }, [st.self, st.guess])

  const winner = scores.her > scores.maxi ? 'Angelina kennt Maxi besser' : scores.maxi > scores.her ? 'Maxi kennt Angelina besser' : 'Unentschieden – ihr kennt euch gleich gut'

  const next = () => {
    navigator.vibrate?.(15)
    if (st.step + 1 >= total) {
      setSt((o) => ({ ...o, done: true }))
      setPhase('sync')
      setTimeout(() => setPhase('result'), 2600)
      return
    }
    setSt((o) => ({ ...o, step: o.step + 1 }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const back = () => setSt((o) => ({ ...o, step: Math.max(0, o.step - 1) }))

  useEffect(() => {
    if (phase !== 'result' || scores.total < 70) return undefined
    const id = setTimeout(() => {
      const colors = ['#ff8fab', '#ffd56a', '#8fd3ff', '#b69cff', '#ffffff']
      confetti({ particleCount: 140, spread: 100, origin: { y: 0.4 }, colors, zIndex: 9999 })
      setTimeout(() => confetti({ particleCount: 90, spread: 150, startVelocity: 25, origin: { y: 0.3 }, colors, zIndex: 9999 }), 350)
    }, 1800)
    return () => clearTimeout(id)
  }, [phase, scores.total])

  const send = async () => {
    if (sending) return
    setSending(true)
    const lines = CATS.map((c) => {
      const p = scores.per.find((x) => x.id === c.id)
      return `${c.title}: Angelina #1 ${c.options[st.self[c.id][0]]} · tippt bei dir #1 ${c.options[st.guess[c.id][0]]} · sie kennt dich ${Math.round(p.herKnows * 100)} %, du sie ${Math.round(p.maxiKnows * 100)} %`
    })
    const body = `Gesamt-Match: ${scores.total} %\nAngelina kennt Maxi: ${scores.her} %\nMaxi kennt Angelina: ${scores.maxi} %\n${winner}\n\n${lines.join('\n')}`
    try {
      await fetch(`${NTFY}?title=${encodeURIComponent('Ranking-Duell: Ergebnis von Angelina')}&tags=trophy`, { method: 'POST', body })
      setSt((o) => ({ ...o, sent: true }))
      setToast('Gesendet – Maxi sieht dein Ergebnis!')
    } catch {
      setToast('Senden hat nicht geklappt – bitte später nochmal.')
    } finally {
      setSending(false)
      setTimeout(() => setToast(''), 3000)
    }
  }

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[460px]">
        <div className="text-center">
          <div className="font-hand text-[40px] font-bold leading-none text-ink">Ranking-Duell</div>
          <div className="mt-1 text-[14px] font-bold text-ink/70">Wer kennt wen besser?</div>
        </div>

        <AnimatePresence mode="wait">
          {phase === 'play' && st.step === -1 && (
            <motion.div key="intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="mt-4 rounded-[24px] border-[2.4px] border-ink bg-white p-5 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
              <div className="grid grid-cols-5 gap-2">
                {CATS.map((c, k) => (
                  <motion.div key={c.id} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.1 + k * 0.08, type: 'spring' }} className="flex aspect-square items-center justify-center rounded-[14px] border-2 border-ink bg-[#fff6d8]">
                    <c.icon className="h-6 w-6 text-ink" strokeWidth={2.2} />
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 space-y-2 text-[14.5px] font-semibold leading-snug text-ink/85">
                <p>5 Kategorien, je 5 Optionen. Sortier sie von Platz 1 (am besten) bis Platz 5 (am wenigsten gut).</p>
                <p>Pro Kategorie zweimal: erst wie du selbst rankst – dann, wie du glaubst, dass Maxi rankt.</p>
                <p>Maxi hat seine Rankings schon abgegeben. Am Ende seht ihr, wer wen besser kennt.</p>
              </div>
              <button type="button" onClick={next} className="btn-accent mt-5 w-full">
                Los geht's
              </button>
            </motion.div>
          )}

          {phase === 'play' && cat && (
            <motion.div key={st.step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} className="mt-4">
              {/* Fortschritt */}
              <div className="flex gap-1">
                {Array.from({ length: total }).map((_, k) => (
                  <div key={k} className={`h-2 flex-1 rounded-full border border-ink ${k < st.step ? 'bg-ink' : k === st.step ? 'bg-[#ff8fab]' : 'bg-white'}`} />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-[20px] border-2 border-ink bg-white p-3 shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border-2 border-ink ${isGuess ? 'bg-[#cfe2ff]' : 'bg-[#ffe0ea]'}`}>
                  <cat.icon className="h-6 w-6 text-ink" strokeWidth={2.2} />
                </div>
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/55">
                    Kategorie {Math.floor(st.step / 2) + 1} von 5 · {cat.title}
                  </div>
                  <div className="font-hand text-[27px] font-bold leading-none text-ink">{isGuess ? 'Wie rankt Maxi (1–5)?' : 'Wie rankst du selbst (1–5)?'}</div>
                </div>
              </div>
              <div className="mt-3">
                <RankList cat={cat} order={isGuess ? st.guess[cat.id] : st.self[cat.id]} onChange={(o) => setSt((old) => ({ ...old, [isGuess ? 'guess' : 'self']: { ...old[isGuess ? 'guess' : 'self'], [cat.id]: o } }))} />
              </div>
              <div className="mt-4 flex gap-2">
                {st.step > 0 && (
                  <button type="button" onClick={back} className="flex items-center justify-center rounded-[16px] border-2 border-ink bg-white px-4 text-ink" aria-label="Zurück">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                )}
                <button type="button" onClick={next} className="btn-accent flex-1">
                  {st.step + 1 >= total ? 'Abgleichen' : isGuess ? 'Nächste Kategorie' : 'Weiter: Maxis Ranking schätzen'}
                </button>
              </div>
            </motion.div>
          )}

          {phase === 'sync' && (
            <motion.div key="sync" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-10 flex flex-col items-center">
              <div className="relative h-40 w-64">
                <motion.div className="absolute left-0 top-6 flex h-28 w-28 items-center justify-center rounded-full border-[2.4px] border-ink bg-[#ffe0ea] font-hand text-[30px] font-bold text-ink" animate={{ x: [0, 70, 58] }} transition={{ duration: 1.4, ease: 'easeInOut' }}>
                  Angelina
                </motion.div>
                <motion.div className="absolute right-0 top-6 flex h-28 w-28 items-center justify-center rounded-full border-[2.4px] border-ink bg-[#cfe2ff] font-hand text-[30px] font-bold text-ink" animate={{ x: [0, -70, -58] }} transition={{ duration: 1.4, ease: 'easeInOut' }}>
                  Maxi
                </motion.div>
                <motion.div className="absolute left-1/2 top-[52px] h-14 w-14 -translate-x-1/2" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.3, 1], opacity: 1 }} transition={{ delay: 1.3, duration: 0.6 }}>
                  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
                    <path d="M20 34 C4 22 0 14 4 8 C8 2 16 3 20 10 C24 3 32 2 36 8 C40 14 36 22 20 34 Z" fill="#ff3b6b" stroke="#2b2d42" strokeWidth="2" />
                  </svg>
                </motion.div>
              </div>
              <div className="mt-2 font-hand text-[30px] font-bold text-ink">Rankings werden abgeglichen …</div>
            </motion.div>
          )}

          {phase === 'result' && (
            <motion.div key="res" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
              <div className="rounded-[24px] border-[2.4px] border-ink bg-white p-5 text-center shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                <div className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-ink/55">Gesamt-Match</div>
                <div className="font-hand text-[86px] font-bold leading-none text-[#ff3b6b]">
                  <CountUp to={scores.total} delay={0.2} /> %
                </div>
                <motion.div className="mt-1 text-[16px] font-extrabold text-ink" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }}>
                  {winner}
                </motion.div>
                <div className="mt-5 space-y-4 text-left">
                  <Bar label="Angelina kennt Maxi" value={scores.her} color="#ff8fab" delay={0.4} />
                  <Bar label="Maxi kennt Angelina" value={scores.maxi} color="#8fb0ff" delay={0.6} />
                  <Bar label="Gleicher Geschmack" value={scores.taste} color="#ffd56a" delay={0.8} />
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {CATS.map((c) => {
                  const p = scores.per.find((x) => x.id === c.id)
                  return (
                    <div key={c.id} className="rounded-[18px] border-2 border-ink bg-white p-3">
                      <div className="flex items-center gap-2">
                        <c.icon className="h-5 w-5 text-ink" strokeWidth={2.2} />
                        <div className="font-extrabold text-ink">{c.title}</div>
                        <div className="ml-auto text-[12px] font-extrabold text-ink/60">
                          {Math.round(p.herKnows * 100)} % / {Math.round(p.maxiKnows * 100)} %
                        </div>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-[12.5px] leading-snug">
                        <div className="rounded-[12px] bg-[#ffe0ea] p-2">
                          <div className="font-bold text-ink/60">Deine #1</div>
                          <div className="font-extrabold text-ink">{c.options[st.self[c.id][0]]}</div>
                          <div className="mt-1 font-bold text-ink/60">Maxi hat getippt</div>
                          <div className="font-extrabold text-ink">{c.options[MAXI.guess[c.id][0]]}</div>
                        </div>
                        <div className="rounded-[12px] bg-[#cfe2ff] p-2">
                          <div className="font-bold text-ink/60">Maxis #1</div>
                          <div className="font-extrabold text-ink">{c.options[MAXI.self[c.id][0]]}</div>
                          <div className="mt-1 font-bold text-ink/60">Du hast getippt</div>
                          <div className="font-extrabold text-ink">{c.options[st.guess[c.id][0]]}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <button type="button" onClick={send} disabled={sending} className="btn-accent mt-5 flex w-full items-center justify-center gap-2 disabled:opacity-60">
                <Send className="h-5 w-5" /> {sending ? 'Wird gesendet …' : st.sent ? 'Nochmal an Maxi senden' : 'Ergebnis an Maxi senden'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSt(freshState())
                  setPhase('play')
                }}
                className="mx-auto mt-3 flex items-center gap-1.5 text-[13px] font-bold text-ink/55 underline"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Nochmal von vorn
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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

// ───────────── Maxis Seite: eigene Rankings erstellen (#/maxi-ranking) ─────────────
export function MaxiRanking() {
  const navigate = useNavigate()
  const [data, setData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('maxi-ranking') || 'null') || { self: { ...MAXI.self }, guess: { ...MAXI.guess } }
    } catch {
      return { self: { ...MAXI.self }, guess: { ...MAXI.guess } }
    }
  })
  const [tab, setTab] = useState('self')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem('maxi-ranking', JSON.stringify(data))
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
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#f7f2fb]">
      <div className="mx-auto w-full max-w-[460px] px-4 pb-16 pt-[max(14px,env(safe-area-inset-top))]">
        <button type="button" onClick={() => navigate('/')} className="flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1 text-[14px] font-bold text-ink">
          <ChevronLeft className="h-4 w-4" /> Kalender
        </button>
        <div className="mt-4 font-hand text-[38px] font-bold leading-none text-ink">Maxis Rankings</div>
        <div className="mt-1 text-[13px] font-semibold text-ink/70">Ranke für dich selbst und schätz Angelina ein. Danach den Code kopieren und Claude schicken.</div>
        <div className="mt-4 grid grid-cols-2 rounded-full border-2 border-ink bg-white p-1 text-[13px] font-extrabold">
          {[
            ['self', 'Mein Ranking'],
            ['guess', 'Angelinas (geschätzt)'],
          ].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-full py-1.5 ${tab === k ? 'bg-ink text-white' : 'text-ink'}`}>
              {l}
            </button>
          ))}
        </div>
        {CATS.map((c) => (
          <div key={c.id} className="mt-5">
            <div className="mb-2 flex items-center gap-2 font-extrabold text-ink">
              <c.icon className="h-5 w-5" /> {c.title}
            </div>
            <RankList cat={c} order={data[tab][c.id]} onChange={(o) => setData((d) => ({ ...d, [tab]: { ...d[tab], [c.id]: o } }))} />
          </div>
        ))}
        <button type="button" onClick={copy} className="btn-accent mt-6 flex w-full items-center justify-center gap-2">
          <Copy className="h-5 w-5" /> {copied ? 'Kopiert!' : 'Code kopieren'}
        </button>
        <textarea readOnly value={code} className="mt-3 h-24 w-full rounded-[12px] border-2 border-ink bg-white p-2 font-mono text-[11px]" />
      </div>
    </div>
  )
}
