import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowLeft, Candy, Check, CupSoda, Luggage, MessageCircle, Pencil, Sparkles, Cookie } from 'lucide-react'
import DoorLayout from '../DoorLayout'

const NTFY_TOPIC = 'maxis-koffer-angelina-2512'
const STORE_KEY = 'packing_list_day4'

const CATEGORIES = [
  { id: 'sweet', name: 'Süße Snacks', Icon: Candy, options: ['KoRo getrocknete Mango', 'More Nutrition (Riegel / Chunky)'] },
  { id: 'salty', name: 'Salzige Snacks', Icon: Cookie, options: ['Stapelchips', 'Salz-Chips'] },
  { id: 'drinks', name: 'Getränke & Specials', Icon: CupSoda, options: ['Matcha-Pulver', 'Red Bull Kaktusfrucht'] },
  { id: 'dm', name: 'dm-Must-Haves', Icon: Sparkles, options: ['Lieblings-Abschminkwasser / Pflege', 'Lutschtabletten / dm-Wunsch'] },
]

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || null
  } catch {
    return null
  }
}

function formatList(selections) {
  return CATEGORIES.filter((c) => selections[c.id])
    .map((c) => `${c.name}: ${selections[c.id]}`)
    .join('\n')
}

/** Stilisierter Koffer mit Fortschritt – hüpft bei jeder Auswahl */
function Suitcase({ count, bump }) {
  const controls = useAnimationControls()
  useEffect(() => {
    if (bump) controls.start({ y: [0, -16, 0], rotate: [0, -4, 3, 0], transition: { type: 'spring', stiffness: 420, damping: 9 } })
  }, [bump, controls])
  return (
    <div className="flex flex-col items-center">
      <motion.div animate={controls} className="relative w-[190px]">
        <div className="mx-auto h-5 w-16 rounded-t-xl border-[2.4px] border-b-0 border-ink" />
        <div className="relative overflow-hidden rounded-[18px] border-[2.4px] border-ink bg-[var(--pink)] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          <div className="absolute inset-y-0 left-6 w-3 bg-ink/15" />
          <div className="absolute inset-y-0 right-6 w-3 bg-ink/15" />
          <div className="relative flex h-[96px] flex-col items-center justify-center">
            <span className="rounded-md border-2 border-ink bg-[var(--paper)] px-2 py-0.5 text-[13px] font-extrabold tracking-wider text-ink">DE ✈ USA</span>
            <div className="mt-2 flex gap-1.5">
              {CATEGORIES.map((c, i) => (
                <motion.span
                  key={c.id}
                  animate={{ scale: i < count ? [1, 1.35, 1] : 1 }}
                  className={`h-3 w-3 rounded-full border-2 border-ink ${i < count ? 'bg-accent' : 'bg-[var(--paper)]'}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mx-6 flex justify-between">
          <span className="h-2.5 w-4 rounded-b-md bg-ink" />
          <span className="h-2.5 w-4 rounded-b-md bg-ink" />
        </div>
      </motion.div>
      <p className="mt-2 text-[14px] font-extrabold text-ink">
        {count} / 4 Kategorien gepackt
      </p>
    </div>
  )
}

export default function PackingListDoor({ door }) {
  const saved = loadState()
  const [selections, setSelections] = useState(saved?.selections || {})
  const [submitted, setSubmitted] = useState(!!saved?.submitted)
  const [activeId, setActiveId] = useState(null)
  const [custom, setCustom] = useState('')
  const [bump, setBump] = useState(0)
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const count = CATEGORIES.filter((c) => selections[c.id]).length
  const active = CATEGORIES.find((c) => c.id === activeId)

  // Zwischenstand merken (noch nicht abgeschickt)
  useEffect(() => {
    if (submitted) return
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ submitted: false, selections }))
    } catch {
      /* ignore */
    }
  }, [selections, submitted])

  const openCategory = (id) => {
    const cur = selections[id]
    const cat = CATEGORIES.find((c) => c.id === id)
    setCustom(cur && !cat.options.includes(cur) ? cur : '')
    setActiveId(id)
    setConfirming(false)
  }

  const choose = (value) => {
    const v = value.trim()
    if (!v) return
    setSelections((s) => ({ ...s, [activeId]: v }))
    setBump((b) => b + 1)
    setTimeout(() => setActiveId(null), 380)
  }

  const send = async () => {
    setSending(true)
    setError('')
    const body = `Angelina hat gewählt (${count}/4):\n\n${formatList(selections)}`
    try {
      const res = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
        method: 'POST',
        headers: { Title: 'Angelinas USA-Packliste', Tags: 'luggage,heart' },
        body,
      })
      if (!res.ok) throw new Error(String(res.status))
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ submitted: true, selections }))
      } catch {
        /* ignore */
      }
      setSubmitted(true)
      confetti({ particleCount: 140, spread: 85, origin: { y: 0.6 }, colors: ['#4366c6', '#e3b3c1', '#f8f3e7', '#ecc6d0'] })
      setTimeout(() => confetti({ particleCount: 80, spread: 120, origin: { y: 0.4 } }), 350)
    } catch {
      setError('Hat gerade nicht geklappt – check kurz dein Internet und versuch es nochmal.')
    } finally {
      setSending(false)
      setConfirming(false)
    }
  }

  const waText = encodeURIComponent(`Meine USA-Packliste für dich ✈🧳\n\n${formatList(selections)}`)

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[380px] text-ink">
        <h1 className="text-center font-hand text-[40px] font-bold leading-none">Maxis Packliste für Angelina</h1>

        <div className="mt-5">
          <Suitcase count={count} bump={bump} />
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
            /* ---------- Final: Koffer ist gepackt ---------- */
            <motion.div key="done" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="paper-card mt-6 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-accent text-white">
                  <Check className="h-6 w-6" strokeWidth={3} />
                </span>
                <h2 className="font-hand text-[28px] font-bold leading-none">Koffer ist gepackt ✓</h2>
              </div>
              <ul className="mt-4 space-y-2">
                {CATEGORIES.filter((c) => selections[c.id]).map(({ id, name, Icon }) => (
                  <li key={id} className="flex items-start gap-3 rounded-2xl border-2 border-ink/20 bg-white/60 px-3 py-2">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-60">{name}</div>
                      <div className="text-[15px] font-bold">{selections[id]}</div>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[15px] font-semibold leading-relaxed">Maxi hat deine Liste bekommen und packt alles für den 25.12. ein! 🧳♥</p>
              <a
                href={`https://wa.me/?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink/40 px-4 py-2 text-[13px] font-bold"
              >
                <MessageCircle className="h-4 w-4" /> Auch per WhatsApp schicken
              </a>
            </motion.div>
          ) : active ? (
            /* ---------- Ansicht B: Produkt wählen ---------- */
            <motion.div key={`cat-${active.id}`} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ type: 'spring', stiffness: 320, damping: 30 }} className="mt-6">
              <button type="button" onClick={() => setActiveId(null)} className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-[var(--paper)] px-4 py-2 text-[14px] font-extrabold shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                <ArrowLeft className="h-4 w-4" /> Zurück zu den Kategorien
              </button>
              <div className="mt-4 flex items-center gap-2">
                <active.Icon className="h-6 w-6 text-accent" />
                <h2 className="font-hand text-[32px] font-bold leading-none">{active.name}</h2>
              </div>
              <p className="mt-2 text-[15px] font-semibold">Such dir genau 1 Sache aus (oder schreib deinen eigenen Wunsch):</p>
              <div className="mt-4 space-y-3">
                {active.options.map((opt) => {
                  const sel = selections[active.id] === opt
                  return (
                    <motion.button
                      key={opt}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => choose(opt)}
                      className={`flex w-full items-center justify-between rounded-[18px] border-[2.4px] border-ink px-4 py-4 text-left text-[17px] font-extrabold shadow-[3px_4px_0_rgb(var(--ink-rgb))] ${sel ? 'bg-accent text-white' : 'bg-[var(--paper)]'}`}
                    >
                      {opt}
                      {sel && <Check className="h-5 w-5" strokeWidth={3} />}
                    </motion.button>
                  )
                })}
                <div className="rounded-[18px] border-[2.4px] border-dashed border-ink/60 bg-white/50 p-3">
                  <label className="flex items-center gap-2 text-[13px] font-extrabold opacity-80">
                    <Pencil className="h-4 w-4" /> Eigener Wunsch
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={custom}
                      onChange={(e) => setCustom(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && choose(custom)}
                      placeholder="z. B. Kinder Riegel …"
                      maxLength={80}
                      className="min-w-0 flex-1 rounded-xl border-2 border-ink/40 bg-white px-3 py-2 text-[16px] font-semibold text-ink outline-none focus:border-ink"
                    />
                    <button type="button" disabled={!custom.trim()} onClick={() => choose(custom)} className="rounded-xl border-2 border-ink bg-accent px-3 text-[14px] font-extrabold text-white disabled:opacity-40">
                      Auswählen
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ---------- Ansicht A: 4 Kategorien ---------- */
            <motion.div key="overview" initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ type: 'spring', stiffness: 320, damping: 30 }} className="mt-5">
              <p className="rounded-2xl border-2 border-ink/25 bg-white/55 px-4 py-3 text-center text-[15px] font-semibold leading-snug">
                Wähle aus jeder der 4 Kategorien <b className="text-accent">genau 1 Produkt</b>, das ich am 25.12. für dich in die USA mitbringe.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {CATEGORIES.map(({ id, name, Icon }, i) => {
                  const val = selections[id]
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => openCategory(id)}
                      className={`flex min-h-[132px] flex-col items-start rounded-[18px] border-[2.4px] p-3 text-left shadow-[3px_4px_0_rgb(var(--ink-rgb))] ${val ? 'border-ink bg-[#dff1e3]' : 'border-ink bg-[var(--paper)]'}`}
                    >
                      <span className={`grid h-9 w-9 place-items-center rounded-full border-2 border-ink ${val ? 'bg-[#3f9c5a] text-white' : 'bg-[var(--pink)]'}`}>
                        {val ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-5 w-5" />}
                      </span>
                      <span className="mt-2 text-[15px] font-extrabold leading-tight">{name}</span>
                      {val ? (
                        <>
                          <span className="mt-1 line-clamp-2 text-[12px] font-bold text-[#2f7a46]">{val}</span>
                          <span className="mt-auto pt-1 text-[11px] font-extrabold underline underline-offset-2 opacity-70">Ändern</span>
                        </>
                      ) : (
                        <span className="mt-auto pt-1 text-[12px] font-bold opacity-60">Noch offen – 1 wählen</span>
                      )}
                    </motion.button>
                  )
                })}
              </div>

              <p className="mt-4 text-center text-[13px] font-extrabold opacity-70">{count} von 4 gewählt</p>

              {error && <p className="mt-2 text-center text-[13px] font-bold text-red-600">{error}</p>}

              <AnimatePresence mode="wait">
                {confirming ? (
                  <motion.div key="confirm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="paper-card mt-3 p-4 text-center">
                    <p className="text-[15px] font-bold">
                      {count < 4 ? `Du hast erst ${count} von 4 gewählt. Trotzdem abschicken?` : 'Alles gepackt! Jetzt abschicken?'}
                      <br />
                      <span className="text-[12px] opacity-60">Danach kannst du nichts mehr ändern.</span>
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => setConfirming(false)} className="flex-1 rounded-xl border-2 border-ink/40 py-2 text-[14px] font-extrabold">
                        Nochmal ändern
                      </button>
                      <button type="button" disabled={sending} onClick={send} className="flex-1 rounded-xl border-2 border-ink bg-accent py-2 text-[14px] font-extrabold text-white disabled:opacity-50">
                        {sending ? 'Wird geschickt …' : 'Ja, abschicken ✈'}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.button
                    key="send"
                    type="button"
                    disabled={count === 0}
                    onClick={() => setConfirming(true)}
                    whileTap={{ scale: 0.97 }}
                    className="btn-accent mt-3 w-full gap-2 !text-[26px] disabled:opacity-40"
                  >
                    <Luggage className="h-6 w-6" /> Koffer packen &amp; abschicken ✈
                  </motion.button>
                )}
              </AnimatePresence>
              {count === 0 && <p className="mt-2 text-center text-[12px] font-semibold opacity-60">Wähl zuerst mindestens 1 Sache aus.</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}
