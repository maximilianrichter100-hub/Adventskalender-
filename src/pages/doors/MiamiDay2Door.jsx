import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, Reorder, useDragControls, useMotionValue } from 'framer-motion'
import { Check, ChevronLeft, Info, Menu, Plus, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Türchen 16: Urlaubstag 2 – Miami.
 * Clean & weiß, Apple-Stil. Intro-Video → 6 Vollbild-Slides (Bilder mit Kamerafahrt + zum Entdecken, Videos) → Liste.
 */
const M = './media/miami/'
const LOOP = './media/music/miami-loop.mp3'
const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'
const KEY = 'miami-tag2-v2'
const store = () => (isTestMode ? sessionStorage : localStorage)
const SF = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif'
const BLUE = '#007aff'
const EASE = [0.45, 0, 0.2, 1]

// Kamerafahrten: [x, y, zoom, Dauer] – x/y relativ zum Bild (0–1)
const SLIDES = [
  {
    id: 'naples', kind: 'photo', src: M + 'map-hd.jpg', thumb: M + 'map-t.jpg', title: 'Naples → Miami', time: '09:00',
    tour: [[0.5, 0.5, 1, 1.2], [0.22, 0.5, 2.6, 3.2], [0.42, 0.53, 2.3, 3.2], [0.62, 0.47, 2.8, 3], [0.82, 0.58, 2.6, 3.2], [0.5, 0.5, 1, 3.5]],
    fact: 'Die Strecke durch die Everglades heißt „Alligator Alley“. Unter ihr gibt es über 30 Tunnel nur für Tiere, damit Florida-Panther sicher rüberkommen.',
  },
  {
    id: 'beach', kind: 'photo', src: M + 'southbeach-hd.jpg', thumb: M + 'southbeach-t.jpg', title: 'South Beach', time: '11:30',
    tour: [[0.5, 0.5, 1, 1.2], [0.44, 0.53, 2.3, 3.4], [0.56, 0.52, 3, 3], [0.33, 0.53, 3, 3.4], [0.8, 0.46, 2.2, 3.4], [0.5, 0.5, 1, 3.5]],
    fact: 'Die bunten Rettungstürme entstanden erst, nachdem Hurrikan Andrew 1992 die alten zerstört hatte. Entworfen hat sie Architekt William Lane.',
  },
  {
    id: 'design', kind: 'video', src: M + 'design.mp4', poster: M + 'design-poster.jpg', thumb: M + 'design-t.jpg', title: 'Design District', time: '14:00',
    fact: 'Die Kuppel mit den Glas-Augen ist der „Fly’s Eye Dome“, 1965 von Buckminster Fuller als Haus der Zukunft erfunden.',
  },
  {
    id: 'bayside', kind: 'video', src: M + 'bayside.mp4', poster: M + 'bayside-poster.jpg', thumb: M + 'bayside-t.jpg', title: 'Bayside', time: '17:00',
    fact: 'Das Riesenrad „Skyviews“ ist 54 Meter hoch und hat 42 Gondeln. Eine davon hat einen Glasboden.',
  },
  {
    id: 'brickell', kind: 'photo', src: M + 'brickell-hd.jpg', thumb: M + 'brickell-t.jpg', title: 'Dinner in Brickell', time: '19:30',
    tour: [[0.5, 0.5, 1, 1.2], [0.46, 0.45, 2, 3.4], [0.62, 0.44, 2.8, 3], [0.33, 0.43, 2.8, 3.4], [0.6, 0.3, 2, 3.4], [0.5, 0.5, 1, 3.5]],
    fact: 'Miami ist die einzige Großstadt der USA, die von einer Frau gegründet wurde: Julia Tuttle, 1896.',
  },
  {
    id: 'home', kind: 'photo', src: M + 'naples-hd.jpg', thumb: M + 'naples-t.jpg', title: 'Zurück nach Naples', time: '22:00',
    tour: [[0.5, 0.5, 1, 1.2], [0.39, 0.58, 2.3, 3.4], [0.3, 0.6, 3, 3], [0.47, 0.54, 3, 3.2], [0.62, 0.42, 2.2, 3.4], [0.72, 0.16, 2.6, 3.2], [0.5, 0.5, 1, 3.5]],
    fact: 'Den Pier von Naples gibt es seit 1888. Nach Hurrikans wurde er immer wieder neu aufgebaut.',
  },
]
const BY_ID = Object.fromEntries(SLIDES.map((s) => [s.id, s]))
const N = SLIDES.length // danach: Liste

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
function useViewport() {
  const get = () => ({ w: window.innerWidth, h: window.innerHeight })
  const [v, setV] = useState(get)
  useEffect(() => {
    const on = () => setV(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return v
}
const haptic = (ms = 8) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* egal */
  }
}

// ───────── Foto: Kamerafahrt + Entdecken ─────────
function PhotoSlide({ s, active, vw, vh, exploring, setExploring }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sc = useMotionValue(1)
  const R = 0.75 // Bilder sind 3:4
  const iw = vw / vh > R ? vw : vh * R
  const ih = iw / R
  const lim = (z) => ({ mx: Math.max(0, (z * iw - vw) / 2), my: Math.max(0, (z * ih - vh) / 2) })
  const target = (fx, fy, z) => {
    const { mx, my } = lim(z)
    return { x: clamp(-z * (fx * iw - iw / 2), -mx, mx), y: clamp(-z * (fy * ih - ih / 2), -my, my), scale: z }
  }
  const go = (t, d) => Promise.all([animate(x, t.x, { duration: d, ease: EASE }), animate(y, t.y, { duration: d, ease: EASE }), animate(sc, t.scale, { duration: d, ease: EASE })])

  // automatische Kamerafahrt
  useEffect(() => {
    if (!active || exploring) return undefined
    let stop = false
    ;(async () => {
      await sleep(250)
      for (let i = 0; !stop; i = (i + 1) % s.tour.length) {
        const [fx, fy, z, d] = s.tour[i]
        await go(target(fx, fy, z), d)
        if (stop) break
        await sleep(z > 1.2 ? 1100 : 900)
      }
    })()
    return () => {
      stop = true
      x.stop()
      y.stop()
      sc.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, exploring, vw, vh])
  useEffect(() => {
    if (!active) {
      x.set(0)
      y.set(0)
      sc.set(1)
    }
  }, [active, x, y, sc])

  const Z = 2.8
  const { mx, my } = lim(Z)
  const down = useRef(null)
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden bg-white"
      onPointerDown={(e) => {
        down.current = { x: e.clientX, y: e.clientY, t: Date.now() }
      }}
      onPointerUp={(e) => {
        const d = down.current
        down.current = null
        if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || Date.now() - d.t > 400) return
        if (!exploring) {
          // an der Tipp-Stelle reinzoomen
          const r = e.currentTarget.getBoundingClientRect()
          const px = (e.clientX - r.left - vw / 2 - x.get()) / sc.get()
          const py = (e.clientY - r.top - vh / 2 - y.get()) / sc.get()
          haptic(10)
          setExploring(true)
          go(target(px / iw + 0.5, py / ih + 0.5, Z), 0.7)
        } else {
          setExploring(false)
        }
      }}
    >
      <motion.img
        src={s.src}
        alt={s.title}
        draggable={false}
        drag={exploring}
        dragConstraints={{ left: -mx, right: mx, top: -my, bottom: my }}
        dragElastic={0.12}
        dragTransition={{ power: 0.25, timeConstant: 220 }}
        className="absolute select-none"
        style={{ width: iw, height: ih, left: (vw - iw) / 2, top: (vh - ih) / 2, x, y, scale: sc, touchAction: 'none', WebkitUserSelect: 'none', maxWidth: 'none' }}
      />
    </motion.div>
  )
}

function VideoSlide({ s, active }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (active) {
      v.currentTime = 0
      v.play().catch(() => {})
    } else v.pause()
  }, [active])
  return <video ref={ref} src={s.src} poster={s.poster} muted loop playsInline preload="auto" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
}

// ───────── Liste / Ranking ─────────
function Row({ id, item, last, note, open, onToggle, onNote, onRemove }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} className="relative bg-white" whileDrag={{ scale: 1.02, zIndex: 5, boxShadow: '0 10px 30px rgba(0,0,0,.14)', borderRadius: 12 }}>
      <div className="flex items-center gap-3 py-2.5 pl-4 pr-2">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          {item.thumb ? (
            <img src={item.thumb} alt="" draggable={false} className="h-11 w-11 shrink-0 rounded-[9px] object-cover" />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[9px] bg-[#f2f2f7] text-[#8e8e93]">
              <Plus className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[17px] text-black">{item.title}</div>
            <div className="truncate text-[13px] text-[#8e8e93]">{note?.trim() ? note : item.custom ? 'Deine Idee' : item.time}</div>
          </div>
        </button>
        <div
          aria-label="Verschieben"
          onPointerDown={(e) => {
            e.preventDefault()
            controls.start(e)
            haptic(8)
          }}
          className="flex h-11 w-10 shrink-0 cursor-grab touch-none items-center justify-center text-[#c7c7cc] active:cursor-grabbing"
        >
          <Menu className="h-5 w-5" />
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="flex items-center gap-2 pb-3 pl-[74px] pr-4">
              <input
                autoFocus
                value={note || ''}
                onChange={(e) => onNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onToggle()}
                placeholder="Notiz hinzufügen"
                maxLength={80}
                className="min-w-0 flex-1 rounded-[10px] bg-[#f2f2f7] px-3 py-2 text-[16px] outline-none"
              />
              {item.custom && (
                <button type="button" onClick={onRemove} className="text-[15px] text-[#ff3b30]">
                  Löschen
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!last && <div className="ml-[74px] h-px bg-[#e5e5ea]" />}
    </Reorder.Item>
  )
}

function Summary({ st, setSt, onBack, onClose }) {
  const [open, setOpen] = useState(null)
  const [idea, setIdea] = useState('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState(false)
  const items = useMemo(() => {
    const m = { ...BY_ID }
    st.ideas.forEach((x) => (m[x.id] = { title: x.text, custom: true }))
    return m
  }, [st.ideas])
  const order = st.order.filter((id) => items[id])
  const edit = (f) => setSt((o) => ({ ...f(o), sent: false }))
  const add = () => {
    const t = idea.trim()
    if (!t) return
    const id = 'i' + Date.now()
    edit((o) => ({ ...o, ideas: [...o.ideas, { id, text: t }], order: [...o.order, id] }))
    setIdea('')
    haptic(10)
  }
  const send = async () => {
    setSending(true)
    setErr(false)
    const lines = order.map((id, i) => {
      const n = st.notes[id]?.trim()
      return `${i + 1}. ${items[id].title}${items[id].custom ? ' (ihre Idee)' : ''}${n ? ` – „${n}“` : ''}`
    })
    try {
      await fetch(`${NTFY}?title=${encodeURIComponent('Miami-Tag: Ranking von Angelina')}&tags=palm_tree`, { method: 'POST', body: `Angelinas Miami-Tag:\n${lines.join('\n')}` })
      setSt((o) => ({ ...o, sent: true }))
      haptic(20)
    } catch {
      setErr(true)
    } finally {
      setSending(false)
    }
  }
  return (
    <div className="absolute inset-0 overflow-y-auto overscroll-contain bg-[#f2f2f7]" style={{ fontFamily: SF }}>
      <div className="mx-auto max-w-md px-4 pb-[max(32px,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]">
        <div className="flex h-12 items-center justify-between">
          <button type="button" onClick={onBack} className="-ml-1.5 flex items-center text-[17px]" style={{ color: BLUE }}>
            <ChevronLeft className="h-6 w-6" strokeWidth={2.4} /> Zurück
          </button>
          <button type="button" onClick={onClose} className="text-[17px] font-semibold" style={{ color: BLUE }}>
            Fertig
          </button>
        </div>
        <h1 className="mt-1 text-[34px] font-bold leading-tight tracking-[-0.02em] text-black">Unser Tag</h1>
        <p className="mt-1 text-[15px] leading-snug text-[#8e8e93]">Sortier nach Vorfreude. Tipp auf etwas für eine Notiz.</p>

        <div className="mt-5 overflow-hidden rounded-[12px] bg-white">
          <Reorder.Group axis="y" values={order} onReorder={(o) => edit((x) => ({ ...x, order: o }))}>
            {order.map((id, i) => (
              <Row
                key={id}
                id={id}
                item={items[id]}
                last={i === order.length - 1}
                note={st.notes[id]}
                open={open === id}
                onToggle={() => setOpen(open === id ? null : id)}
                onNote={(v) => edit((o) => ({ ...o, notes: { ...o.notes, [id]: v } }))}
                onRemove={() => {
                  setOpen(null)
                  edit((o) => ({ ...o, ideas: o.ideas.filter((x) => x.id !== id), order: o.order.filter((x) => x !== id) }))
                }}
              />
            ))}
          </Reorder.Group>
        </div>

        <div className="mt-6 px-4 text-[13px] uppercase tracking-[0.02em] text-[#8e8e93]">Eigene Idee</div>
        <div className="mt-1.5 flex items-center gap-3 rounded-[12px] bg-white py-1.5 pl-4 pr-1.5">
          <input
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="z. B. Bootstour"
            maxLength={50}
            className="min-w-0 flex-1 bg-transparent py-2 text-[17px] outline-none"
          />
          <button type="button" aria-label="Idee hinzufügen" onClick={add} disabled={!idea.trim()} className="flex h-9 w-9 items-center justify-center rounded-full text-white disabled:opacity-30" style={{ backgroundColor: BLUE }}>
            <Plus className="h-5 w-5" strokeWidth={2.6} />
          </button>
        </div>

        <motion.button whileTap={{ scale: 0.97 }} type="button" onClick={send} disabled={sending} className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold text-white disabled:opacity-60" style={{ backgroundColor: st.sent ? '#34c759' : '#000' }}>
          {st.sent ? (
            <>
              <Check className="h-5 w-5" strokeWidth={2.8} /> Gesendet
            </>
          ) : sending ? (
            'Senden …'
          ) : (
            'An Maxi senden'
          )}
        </motion.button>
        <p className="mt-3 min-h-[18px] text-center text-[13px] text-[#8e8e93]">{err ? 'Hat nicht geklappt. Versuch es nochmal.' : st.sent ? 'Du kannst jederzeit etwas ändern und nochmal senden.' : ''}</p>
      </div>
    </div>
  )
}

// ───────── Türchen ─────────
const fresh = () => ({ order: SLIDES.map((s) => s.id), ideas: [], notes: {}, sent: false, done: false, hint: false })

export default function MiamiDay2Door() {
  const navigate = useNavigate()
  const music = useMusic()
  const loopRef = useRef(null)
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
      return { ...fresh(), ...JSON.parse(store().getItem(KEY) || '{}') }
    } catch {
      return fresh()
    }
  })
  useEffect(() => {
    try {
      store().setItem(KEY, JSON.stringify(st))
    } catch {
      /* egal */
    }
  }, [st])

  const { w: vw, h: vh0 } = useViewport()
  const top = isTestMode ? 44 : 0
  const vh = vh0 - top
  const [phase, setPhase] = useState('start') // start | intro | slides
  const [idx, setIdx] = useState(0)
  const [exploring, setExploring] = useState(false)
  const [fact, setFact] = useState(false)
  const tx = useMotionValue(0)

  const goTo = (n) => {
    const t = clamp(n, 0, N)
    if (t !== idx) haptic(8)
    setIdx(t)
    setExploring(false)
    if (t === N) setSt((o) => ({ ...o, done: true }))
    animate(tx, -t * vw, { type: 'spring', stiffness: 320, damping: 36 })
  }
  useEffect(() => {
    tx.set(-idx * vw)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vw])
  useEffect(() => {
    if (phase === 'slides' && !st.hint) {
      const t = setTimeout(() => setSt((o) => ({ ...o, hint: true })), 4500)
      return () => clearTimeout(t)
    }
    return undefined
  }, [phase, st.hint])

  const close = () => navigate('/')
  const cur = SLIDES[Math.min(idx, N - 1)]
  const onSummary = idx === N

  return (
    <div className="fixed inset-0 z-[70] overflow-hidden bg-white text-black" style={{ fontFamily: SF, WebkitFontSmoothing: 'antialiased' }}>
      <AnimatePresence>
        {/* ───── Start ───── */}
        {phase === 'start' && (
          <motion.div key="start" exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center px-8" style={{ top }}>
            <button type="button" aria-label="Schließen" onClick={close} className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f2f7] text-[#3c3c43]">
              <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
            </button>
            <motion.img
              src={M + 'intro-poster.jpg'}
              alt=""
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              className="w-[min(60vw,290px)] rounded-[28px] object-cover"
              style={{ aspectRatio: '9/14', boxShadow: '0 30px 60px -20px rgba(0,0,0,.28), 0 10px 20px -10px rgba(0,0,0,.12)' }}
            />
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.7 }} className="mt-9 text-center">
              <div className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#8e8e93]">Urlaubstag 2</div>
              <div className="mt-1 text-[44px] font-bold leading-none tracking-[-0.03em]">Miami</div>
            </motion.div>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => {
                startLoop()
                haptic(15)
                setPhase('intro')
              }}
              className="mt-8 h-[50px] rounded-full bg-black px-10 text-[17px] font-semibold text-white"
            >
              Starten
            </motion.button>
            {st.done && (
              <button
                type="button"
                onClick={() => {
                  startLoop()
                  setIdx(N)
                  tx.set(-N * vw)
                  setPhase('slides')
                }}
                className="mt-4 text-[15px]"
                style={{ color: BLUE }}
              >
                Zu unserer Liste
              </button>
            )}
          </motion.div>
        )}

        {/* ───── Intro-Video ───── */}
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-x-0 bottom-0 bg-white" style={{ top }}>
            <video src={M + 'intro.mp4'} poster={M + 'intro-poster.jpg'} autoPlay muted playsInline onEnded={() => setPhase('slides')} className="h-full w-full object-cover" />
            <button type="button" onClick={() => setPhase('slides')} className="absolute bottom-[max(24px,env(safe-area-inset-bottom))] right-5 rounded-full bg-black/25 px-4 py-2 text-[15px] font-medium text-white backdrop-blur-xl">
              Überspringen
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ───── Slides ───── */}
      {phase === 'slides' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top }}>
          <motion.div
            className="absolute left-0 top-0 h-full"
            style={{ width: (N + 1) * vw, x: tx }}
            drag={exploring || onSummary ? false : 'x'}
            dragConstraints={{ left: -N * vw, right: 0 }}
            dragElastic={0.18}
            dragMomentum={false}
            onDragEnd={(e, i) => {
              if (i.offset.x < -vw * 0.18 || i.velocity.x < -400) goTo(idx + 1)
              else if (i.offset.x > vw * 0.18 || i.velocity.x > 400) goTo(idx - 1)
              else goTo(idx)
            }}
          >
            {SLIDES.map((s, i) => (
              <div key={s.id} className="absolute top-0 h-full overflow-hidden" style={{ left: i * vw, width: vw }}>
                {Math.abs(i - idx) <= 1 &&
                  (s.kind === 'photo' ? <PhotoSlide s={s} active={i === idx} vw={vw} vh={vh} exploring={exploring && i === idx} setExploring={setExploring} /> : <VideoSlide s={s} active={i === idx} />)}
              </div>
            ))}
            <div className="absolute top-0 h-full" style={{ left: N * vw, width: vw }}>
              {idx >= N - 1 && <Summary st={st} setSt={setSt} onBack={() => goTo(N - 1)} onClose={close} />}
            </div>
          </motion.div>

          {/* Bedienelemente */}
          <AnimatePresence>
            {!onSummary && !exploring && (
              <motion.div key="ui" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="pointer-events-none absolute inset-0">
                <div className="absolute inset-x-0 top-0 h-28" style={{ background: 'linear-gradient(rgba(0,0,0,.2), transparent)' }} />
                <div className="absolute inset-x-0 bottom-0 h-48" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.4))' }} />
                <div className="absolute inset-x-3 top-[max(10px,env(safe-area-inset-top))] flex gap-1">
                  {SLIDES.map((s, i) => (
                    <div key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
                      <motion.div className="h-full bg-white" initial={false} animate={{ width: i <= idx ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
                    </div>
                  ))}
                </div>
                <button type="button" aria-label="Schließen" onClick={close} className="pointer-events-auto absolute right-3 top-[max(22px,calc(env(safe-area-inset-top)+12px))] flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-xl">
                  <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
                </button>
                <AnimatePresence mode="wait">
                  <motion.div key={cur.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="absolute bottom-[max(28px,env(safe-area-inset-bottom))] left-5 right-20 text-white">
                    <div className="text-[15px] font-medium text-white/75">{cur.time}</div>
                    <div className="text-[30px] font-bold leading-tight tracking-[-0.02em]" style={{ textShadow: '0 1px 12px rgba(0,0,0,.2)' }}>
                      {cur.title}
                    </div>
                  </motion.div>
                </AnimatePresence>
                <button type="button" aria-label="Info" onClick={() => setFact(true)} className="pointer-events-auto absolute bottom-[max(30px,calc(env(safe-area-inset-bottom)+4px))] right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xl">
                  <Info className="h-[22px] w-[22px]" strokeWidth={2.2} />
                </button>
                <AnimatePresence>
                  {!st.hint && idx === 0 && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.8 }} className="absolute inset-x-0 top-[42%] flex justify-center">
                      <div className="rounded-full bg-black/35 px-4 py-2 text-[14px] font-medium text-white backdrop-blur-xl">Tippen zum Entdecken · Wischen für weiter</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {exploring && (
            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} type="button" onClick={() => setExploring(false)} className="absolute right-4 top-[max(14px,env(safe-area-inset-top))] rounded-full bg-black/30 px-4 py-2 text-[15px] font-semibold text-white backdrop-blur-xl">
              Fertig
            </motion.button>
          )}

          {/* Info-Sheet */}
          <AnimatePresence>
            {fact && !onSummary && (
              <motion.div key="bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFact(false)} className="absolute inset-0 bg-black/25" />
            )}
            {fact && !onSummary && (
              <motion.div
                key="sheet"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 380, damping: 40 }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={(e, i) => (i.offset.y > 60 || i.velocity.y > 300) && setFact(false)}
                className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white px-6 pb-[max(28px,env(safe-area-inset-bottom))] pt-2.5"
              >
                <div className="mx-auto h-[5px] w-9 rounded-full bg-[#d1d1d6]" />
                <div className="mt-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#8e8e93]">Wusstest du?</div>
                <p className="mt-1.5 text-[19px] font-medium leading-[1.35] tracking-[-0.01em] text-black">{cur.fact}</p>
                <button type="button" onClick={() => setFact(false)} className="mt-6 h-[50px] w-full rounded-full bg-[#f2f2f7] text-[17px] font-semibold" style={{ color: BLUE }}>
                  Fertig
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}
