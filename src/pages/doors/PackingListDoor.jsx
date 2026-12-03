import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowLeft, Candy, Check, MessageCircle, Pencil, Sparkles } from 'lucide-react'
import DoorLayout from '../DoorLayout'

const NTFY_TOPIC = 'maxis-koffer-angelina-2512'
const STORE_KEY = 'packing_list_day4'

const CATEGORIES = [
  { id: 'sweet', name: 'Süße Snacks', emoji: '🍫', Icon: Candy, options: ['Etwas von More Nutrition (Riegel / Chunky)', 'Etwas von KoRo (z. B. getrocknete Mango)'] },
  { id: 'dm', name: 'dm-Must-Haves', emoji: '🧴', Icon: Sparkles, options: ['Dein Lieblings-Abschminkwasser / Pflege', 'Lutschtabletten / Kleinkram von dm'] },
]

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY))
    return s?.choice?.item ? s : null
  } catch {
    return null
  }
}

/** Koffer mit aufklappbarem Deckel */
function Suitcase({ open, item, flying }) {
  return (
    <motion.div
      className="relative mx-auto w-[210px]"
      animate={flying ? { x: [0, 0, 420], y: [0, -20, -180], rotate: [0, -6, -18], scale: [1, 1.05, 0.5] } : { x: 0, y: 0, rotate: 0, scale: 1 }}
      transition={flying ? { duration: 1.8, times: [0, 0.35, 1], ease: 'easeIn' } : { duration: 0.3 }}
    >
      {/* Deckel */}
      <motion.div
        className="relative z-20 h-[46px] rounded-t-[18px] border-[2.4px] border-ink bg-[var(--pink)]"
        style={{ transformOrigin: '50% 100%' }}
        animate={{ rotateX: open ? 118 : 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
      >
        <div className="absolute -top-[18px] left-1/2 h-[18px] w-16 -translate-x-1/2 rounded-t-xl border-[2.4px] border-b-0 border-ink" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-md border-2 border-ink bg-[var(--paper)] px-2 text-[12px] font-extrabold tracking-wider text-ink">DE ✈ USA</span>
      </motion.div>
      {/* Korpus */}
      <div className="relative z-10 -mt-[2px] h-[92px] rounded-b-[18px] border-[2.4px] border-ink bg-[var(--pink)] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
        <div className="absolute inset-y-0 left-7 w-3 bg-ink/15" />
        <div className="absolute inset-y-0 right-7 w-3 bg-ink/15" />
        <AnimatePresence>
          {item && (
            <motion.div
              key={item}
              initial={{ y: -150, opacity: 0, rotate: -12, scale: 0.8 }}
              animate={{ y: 14, opacity: 1, rotate: -3, scale: 1 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ type: 'spring', stiffness: 220, damping: 13 }}
              className="absolute inset-x-5 top-0 rounded-xl border-2 border-ink bg-[var(--paper)] px-2 py-1.5 text-center text-[12px] font-extrabold leading-tight text-ink"
            >
              🎁 {item}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mx-7 flex justify-between">
        <span className="h-2.5 w-4 rounded-b-md bg-ink" />
        <span className="h-2.5 w-4 rounded-b-md bg-ink" />
      </div>
    </motion.div>
  )
}

const slide = { initial: { opacity: 0, x: 50 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -50 }, transition: { type: 'spring', stiffness: 300, damping: 30 } }

export default function PackingListDoor({ door }) {
  const saved = load()
  const [done, setDone] = useState(!!saved?.submitted)
  const [cat, setCat] = useState(saved?.choice ? CATEGORIES.find((c) => c.id === saved.choice.cat) : null)
  const [item, setItem] = useState(saved?.choice?.item || '')
  const [step, setStep] = useState(saved?.submitted ? 4 : 1) // 1 Kategorie · 2 Sache · 3 Abschicken · 4 fertig
  const [custom, setCustom] = useState('')
  const [phase, setPhase] = useState(null) // 'closing' | 'flying'
  const [error, setError] = useState('')

  const pickCat = (c) => {
    setCat(c)
    setCustom('')
    setStep(2)
  }
  const pickItem = (v) => {
    const t = v.trim()
    if (!t) return
    setItem(t)
    setStep(3)
  }
  const reset = () => {
    setItem('')
    setCat(null)
    setStep(1)
    setError('')
  }

  const send = async () => {
    setError('')
    setPhase('closing')
    try {
      const res = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
        method: 'POST',
        headers: { Title: 'Angelinas USA-Packliste', Tags: 'luggage,heart' },
        body: `Angelina wünscht sich für den 25.12.:\n\n${cat.name}: ${item}`,
      })
      if (!res.ok) throw new Error(String(res.status))
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ submitted: true, choice: { cat: cat.id, item } }))
      } catch {
        /* ignore */
      }
      setTimeout(() => setPhase('flying'), 700)
      setTimeout(() => {
        confetti({ particleCount: 150, spread: 90, origin: { y: 0.55 }, colors: ['#4366c6', '#e3b3c1', '#f8f3e7', '#ecc6d0'] })
        setPhase(null)
        setDone(true)
        setStep(4)
      }, 2500)
    } catch {
      setPhase(null)
      setError('Hat gerade nicht geklappt – check kurz dein Internet und versuch es nochmal.')
    }
  }

  const lidOpen = step === 2 || (step === 3 && !phase)
  const waText = encodeURIComponent(`Mein Wunsch für deinen Koffer ✈🧳\n\n${cat?.name}: ${item}`)

  const catButtons = CATEGORIES.map((c, i) => (
    <motion.button
      key={c.id}
      type="button"
      onClick={() => pickCat(c)}
      initial={{ opacity: 0, y: 20, rotate: i ? 3 : -3 }}
      animate={{ opacity: 1, y: 0, rotate: i ? 1.5 : -1.5 }}
      whileTap={{ scale: 0.95, rotate: 0 }}
      transition={{ delay: 0.15 * i, type: 'spring', stiffness: 260, damping: 16 }}
      className="flex flex-1 flex-col items-center rounded-[20px] border-[2.4px] border-ink bg-[var(--paper)] px-2 py-5 shadow-[3px_4px_0_rgb(var(--ink-rgb))]"
    >
      <motion.span animate={{ y: [0, -6, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.5 }} className="text-[44px]">
        {c.emoji}
      </motion.span>
      <span className="mt-2 text-[17px] font-extrabold leading-tight">{c.name}</span>
      <span className="mt-1 text-[11px] font-bold opacity-60">antippen</span>
    </motion.button>
  ))

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[380px] text-ink">
        <h1 className="text-center font-hand text-[40px] font-bold leading-none">Maxis Packliste für Angelina</h1>

        {/* So läuft's */}
        {!done && (
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ['🧳', 'Du suchst dir 1 Sache aus'],
              ['🛒', 'Ich kauf sie hier in Deutschland'],
              ['✈️', 'Am 25.12. bring ich sie dir mit'],
            ].map(([e, t], i) => (
              <motion.div key={t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.15 }} className="rounded-2xl border-2 border-ink/25 bg-white/55 px-1.5 py-2">
                <div className="text-[24px]">{e}</div>
                <div className="mt-0.5 text-[11.5px] font-extrabold leading-tight">{t}</div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="relative mt-8" style={{ perspective: 700 }}>
          <Suitcase open={lidOpen} item={step === 3 ? item : ''} flying={phase === 'flying'} />
        </div>

        {/* Schritt-Anzeige */}
        {!done && (
          <div className="mt-4 flex items-center justify-center gap-2 text-[12px] font-extrabold">
            {['Kategorie', 'Sache', 'Abschicken'].map((l, i) => (
              <span key={l} className={`rounded-full border-2 px-2.5 py-0.5 ${step === i + 1 ? 'border-ink bg-accent text-white' : step > i + 1 ? 'border-ink/40 bg-[#dff1e3]' : 'border-ink/25 opacity-60'}`}>
                {i + 1}. {l}
              </span>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="s1" {...slide} className="mt-5">
              <p className="text-center text-[16px] font-bold leading-snug">
                Du darfst dir <b className="text-accent">genau 1 Sache</b> wünschen.
                <br />
                Entscheide dich zuerst für eine Kategorie:
              </p>
              <div className="mt-4 flex items-stretch gap-2">
                {catButtons[0]}
                <span className="self-center font-hand text-[24px] font-bold opacity-70">oder</span>
                {catButtons[1]}
              </div>
            </motion.div>
          )}

          {step === 2 && cat && (
            <motion.div key="s2" {...slide} className="mt-5">
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-[var(--paper)] px-4 py-2 text-[14px] font-extrabold shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                <ArrowLeft className="h-4 w-4" /> Andere Kategorie
              </button>
              <h2 className="mt-4 font-hand text-[32px] font-bold leading-none">
                {cat.emoji} {cat.name}
              </h2>
              <p className="mt-1 text-[15px] font-semibold">Was soll in deinen Koffer? Such dir 1 Sache aus:</p>
              <div className="mt-3 space-y-3">
                {cat.options.map((o, i) => (
                  <motion.button key={o} type="button" onClick={() => pickItem(o)} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i }} whileTap={{ scale: 0.97 }} className="w-full rounded-[18px] border-[2.4px] border-ink bg-[var(--paper)] px-4 py-4 text-left text-[16px] font-extrabold shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                    {o}
                  </motion.button>
                ))}
                <div className="rounded-[18px] border-[2.4px] border-dashed border-ink/60 bg-white/50 p-3">
                  <label className="flex items-center gap-2 text-[13px] font-extrabold opacity-80">
                    <Pencil className="h-4 w-4" /> Oder dein eigener Wunsch
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && pickItem(custom)} placeholder="Was genau?" maxLength={80} className="min-w-0 flex-1 rounded-xl border-2 border-ink/40 bg-white px-3 py-2 text-[16px] font-semibold text-ink outline-none focus:border-ink" />
                    <button type="button" disabled={!custom.trim()} onClick={() => pickItem(custom)} className="rounded-xl border-2 border-ink bg-accent px-3 text-[14px] font-extrabold text-white disabled:opacity-40">
                      Nehmen
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="s3" {...slide} className="mt-5 text-center">
              <p className="text-[13px] font-extrabold uppercase tracking-wider opacity-60">Dein Wunsch</p>
              <p className="mt-1 font-hand text-[30px] font-bold leading-tight">{item}</p>
              <p className="mt-2 text-[14px] font-semibold opacity-80">Ich kauf’s ein, pack’s in meinen Koffer – und am 25.12. hast du’s in der Hand. ♥</p>
              {error && <p className="mt-2 text-[13px] font-bold text-red-600">{error}</p>}
              <motion.button type="button" disabled={!!phase} onClick={send} whileTap={{ scale: 0.96 }} animate={phase ? {} : { scale: [1, 1.03, 1] }} transition={{ duration: 1.4, repeat: Infinity }} className="btn-accent mt-4 w-full !text-[25px] disabled:opacity-70">
                {phase ? 'Koffer geht zu …' : 'Koffer zu & abschicken ✈'}
              </motion.button>
              {!phase && (
                <button type="button" onClick={reset} className="mt-3 text-[13px] font-bold underline underline-offset-2 opacity-70">
                  Doch was anderes aussuchen
                </button>
              )}
              <p className="mt-2 text-[11px] font-semibold opacity-50">Nach dem Abschicken kannst du nichts mehr ändern.</p>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="s4" initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }} className="paper-card mt-6 p-5 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-accent text-white">
                <Check className="h-7 w-7" strokeWidth={3} />
              </span>
              <h2 className="mt-2 font-hand text-[32px] font-bold leading-none">Koffer ist gepackt ✓</h2>
              <div className="mt-3 rounded-2xl border-2 border-ink/20 bg-white/60 px-3 py-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-60">{cat?.name}</div>
                <div className="text-[17px] font-extrabold">{item}</div>
              </div>
              <p className="mt-3 text-[15px] font-semibold leading-relaxed">Maxi hat deinen Wunsch bekommen und bringt ihn dir am 25.12. mit! ✈♥</p>
              <a href={`https://wa.me/?text=${waText}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink/40 px-4 py-2 text-[13px] font-bold">
                <MessageCircle className="h-4 w-4" /> Auch per WhatsApp schicken
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}
