import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, Reorder, useDragControls, useMotionValue } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Info, Menu, Plus, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Türchen 16: Urlaubstag 2 – Miami.
 * Clean & weiß, Apple-Stil. Koffer-Video → Karte (Weg nach Miami wischen) → 5 Vollbild-Bilder mit Kamerafahrt → Liste.
 */
const M = './media/miami/'
const LOOP = './media/music/miami-loop.mp3'
const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'
const KEY = 'miami-tag2-v3'
const store = () => (isTestMode ? sessionStorage : localStorage)
const SF = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif'
const BLUE = '#007aff'
const EASE = [0.45, 0, 0.2, 1]

const ROUTE = 'M200 606 C 290 650, 400 692, 505 718 S 650 742, 724 742' // Naples → Miami auf map-hd (900×1200-Raster)
const MAP = { id: 'naples', title: 'Naples → Miami', time: '09:00', thumb: M + 'map-t.jpg' }

// Kamerafahrten: [x, y, zoom, Dauer] – x/y relativ zum Bild (0–1)
const SLIDES = [
  {
    id: 'beach', src: M + 'southbeach-hd.jpg', thumb: M + 'southbeach-t.jpg', title: 'South Beach', time: '11:30',
    tour: [[0.5, 0.5, 1, 1.2], [0.44, 0.53, 2.3, 3.4], [0.56, 0.52, 3, 3], [0.33, 0.53, 3, 3.4], [0.8, 0.46, 2.2, 3.4], [0.5, 0.5, 1, 3.5]],
    fact: 'Die bunten Rettungstürme entstanden erst, nachdem Hurrikan Andrew 1992 die alten zerstört hatte. Entworfen hat sie Architekt William Lane.',
  },
  {
    id: 'design', src: M + 'design-hd.jpg', thumb: M + 'design-t.jpg', title: 'Design District', time: '14:00',
    tour: [[0.5, 0.5, 1, 1.2], [0.52, 0.53, 2.6, 3.4], [0.52, 0.53, 3.4, 2.6], [0.56, 0.34, 2.2, 3.4], [0.5, 0.9, 2.2, 3.2], [0.5, 0.5, 1, 3.5]],
    fact: 'Noch in den 90ern war der Design District ein fast verlassenes Viertel. Heute stehen dort Luxus-Boutiquen und Kunstwerke an fast jeder Ecke.',
  },
  {
    id: 'bayfront', src: M + 'bayfront-hd.jpg', thumb: M + 'bayfront-t.jpg', title: 'Bayfront Park', time: '17:00',
    tour: [[0.5, 0.5, 1, 1.2], [0.5, 0.46, 2, 3.4], [0.62, 0.47, 3, 3], [0.36, 0.44, 3, 3.4], [0.75, 0.28, 2.2, 3.4], [0.5, 0.5, 1, 3.5]],
    fact: 'Im Bayfront Park steht eine Statue von Julia Tuttle. Sie hat Miami 1896 gegründet – die einzige Großstadt der USA, die von einer Frau gegründet wurde.',
  },
  {
    id: 'brickell', src: M + 'brickell-hd.jpg', thumb: M + 'brickell-t.jpg', title: 'Dinner in Brickell', time: '19:30',
    tour: [[0.5, 0.5, 1, 1.2], [0.46, 0.45, 2, 3.4], [0.62, 0.44, 2.8, 3], [0.33, 0.43, 2.8, 3.4], [0.6, 0.3, 2, 3.4], [0.5, 0.5, 1, 3.5]],
    fact: 'Brickell nennen viele das „Manhattan des Südens“: Hier sitzen so viele internationale Banken wie kaum irgendwo sonst in den USA.',
  },
  {
    id: 'home', src: M + 'naples-hd.jpg', thumb: M + 'naples-t.jpg', title: 'Zurück nach Naples', time: '22:00',
    tour: [[0.5, 0.5, 1, 1.2], [0.39, 0.58, 2.3, 3.4], [0.3, 0.6, 3, 3], [0.47, 0.54, 3, 3.2], [0.62, 0.42, 2.2, 3.4], [0.72, 0.16, 2.6, 3.2], [0.5, 0.5, 1, 3.5]],
    fact: 'Den Pier von Naples gibt es seit 1888. Nach Hurrikans wurde er immer wieder neu aufgebaut.',
  },
]
const BY_ID = Object.fromEntries([MAP, ...SLIDES].map((s) => [s.id, s]))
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

// ───────── Karte: reinzoomen, Weg nach Miami wischen, Miami antippen ─────────
const GLASS = { background: 'rgba(255,255,255,.22)', backdropFilter: 'blur(14px) saturate(180%)', WebkitBackdropFilter: 'blur(14px) saturate(180%)', border: '1px solid rgba(255,255,255,.55)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.7), 0 8px 24px rgba(0,0,0,.18)' }
function routePoints() {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  const p = document.createElementNS(ns, 'path')
  p.setAttribute('d', ROUTE)
  svg.appendChild(p)
  document.body.appendChild(svg)
  const L = p.getTotalLength()
  const pts = Array.from({ length: 201 }, (_, i) => {
    const q = p.getPointAtLength((L * i) / 200)
    return [q.x / 900, q.y / 1200]
  })
  svg.remove()
  return { L, pts }
}
const ZMIN = 1.25
const ZMAX = 4.5
function MapDrive({ vw, vh, onDone }) {
  const R = 0.75
  const iw = vw / vh > R ? vw : vh * R
  const ih = iw / R
  const route = useMemo(routePoints, [])
  const [t, setT] = useState(0)
  const [z, setZ] = useState(1)
  const [k, setK] = useState(0) // 0 = ganze Karte, 1 = reingezoomt bei Naples
  const [ready, setReady] = useState(false)
  const ptrs = useRef(new Map())
  const pinch = useRef(null)
  const ptAt = (tt) => route.pts[Math.round(clamp(tt, 0, 1) * 200)]

  // Kamera: Mittelpunkt (fx, fy) + Zoom → Verschiebung, am Rand begrenzt
  const cam = (fx, fy, zz) => {
    const mx = Math.max(0, (zz * iw - vw) / 2)
    const my = Math.max(0, (zz * ih - vh) / 2)
    return { x: clamp(-zz * (fx * iw - iw / 2), -mx, mx), y: clamp(-zz * (fy * ih - ih / 2), -my, my) }
  }
  useEffect(() => {
    const c = animate(0, 1, { duration: 3.2, delay: 0.9, ease: [0.6, 0, 0.2, 1], onUpdate: setK, onComplete: () => setReady(true) })
    return () => c.stop()
  }, [])
  const ZIN = 2.6
  const p0 = ptAt(t)
  const Z0 = Math.min(1, vw / iw, vh / ih) * 0.96
  const zz = ready ? z : Z0 + (ZIN - Z0) * k
  const fx = ready ? p0[0] : 0.5 + (p0[0] - 0.5) * k
  const fy = ready ? p0[1] : 0.5 + (p0[1] - 0.5) * k
  const { x, y } = cam(fx, fy, zz)
  const toScreen = (q) => ({ sx: vw / 2 + x + zz * (q[0] * iw - iw / 2), sy: vh / 2 + y + zz * (q[1] * ih - ih / 2) })
  const me = toScreen(p0)
  const mia = toScreen(route.pts[200])
  const arrived = t >= 0.985
  useEffect(() => {
    if (ready) setZ(ZIN)
  }, [ready])
  useEffect(() => {
    if (arrived) haptic(25)
  }, [arrived])

  const down = (e) => {
    if (!ready) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()]
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z }
    }
  }
  const move = (e) => {
    const prev = ptrs.current.get(e.pointerId)
    if (!prev) return
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptrs.current.size >= 2 && pinch.current) {
      const [a, b] = [...ptrs.current.values()]
      setZ(clamp((pinch.current.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d, ZMIN, ZMAX))
      return
    }
    // Wischen entlang der Route: Karte folgt dem Finger
    const dx = e.clientX - prev.x
    const routePx = route.L * (iw / 900) * z
    setT((o) => clamp(o - (dx * 1.15) / routePx, 0, 1))
  }
  const up = (e) => {
    ptrs.current.delete(e.pointerId)
    if (ptrs.current.size < 2) pinch.current = null
  }

  return (
    <div
      className="absolute inset-0 touch-none overflow-hidden bg-white"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onWheel={(e) => ready && setZ((o) => clamp(o * Math.exp(-e.deltaY * 0.0022), ZMIN, ZMAX))}
    >
      <img
        src={M + 'map-hd.jpg'}
        alt="Karte Naples nach Miami"
        draggable={false}
        className="absolute select-none"
        style={{ width: iw, height: ih, left: (vw - iw) / 2, top: (vh - ih) / 2, transform: `translate(${x}px, ${y}px) scale(${zz})`, maxWidth: 'none', willChange: 'transform' }}
      />
      {/* wir zwei */}
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: k > 0.6 ? 1 : 0, scale: k > 0.6 ? 1 : 0.6 }}
        className="pointer-events-none absolute flex h-[46px] w-[76px] items-center justify-center rounded-full"
        style={{ ...GLASS, left: me.sx - 38, top: me.sy - 23 }}
      >
        <img src="./media/ranking/maxi.png" alt="" className="h-[34px] w-[34px] rounded-full object-cover ring-2 ring-white" />
        <img src="./media/ranking/angelina.png" alt="" className="-ml-2 h-[34px] w-[34px] rounded-full object-cover ring-2 ring-white" />
      </motion.div>
      {/* dezenter Wisch-Hinweis */}
      <AnimatePresence>
        {ready && t < 0.03 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.4 }} className="pointer-events-none absolute flex h-9 items-center gap-0.5 rounded-full px-3 text-white" style={{ ...GLASS, left: me.sx + 46, top: me.sy - 18 }}>
            {[0, 1, 2].map((i) => (
              <motion.div key={i} animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18 }}>
                <ChevronRight className="h-4 w-4" strokeWidth={3} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      {/* Miami antippen */}
      <AnimatePresence>
        {arrived && (
          <motion.button
            type="button"
            aria-label="Miami"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              haptic(15)
              onDone()
            }}
            className="absolute h-[74px] w-[74px] rounded-full"
            style={{ left: mia.sx - 37, top: mia.sy - 37 }}
          >
            <motion.span className="absolute inset-0 rounded-full" style={GLASS} animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
            <motion.span className="absolute inset-0 rounded-full border border-white/80" animate={{ scale: [1, 1.9], opacity: [0.8, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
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
const fresh = () => ({ order: [MAP, ...SLIDES].map((s) => s.id), ideas: [], notes: {}, sent: false, done: false, hint: false })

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
            <video src={M + 'intro.mp4'} poster={M + 'intro-poster.jpg'} autoPlay muted playsInline onEnded={() => setPhase('map')} className="h-full w-full object-cover" />
            <button type="button" onClick={() => setPhase('map')} className="absolute bottom-[max(24px,env(safe-area-inset-bottom))] right-5 rounded-full bg-black/25 px-4 py-2 text-[15px] font-medium text-white backdrop-blur-xl">
              Überspringen
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ───── Karte ───── */}
      <AnimatePresence>
        {phase === 'map' && (
          <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.6 }} className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top }}>
            <MapDrive vw={vw} vh={vh} onDone={() => setPhase('slides')} />
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.4, duration: 0.8 }} className="pointer-events-none absolute inset-0">
              <div className="absolute inset-x-0 top-0 h-28" style={{ background: 'linear-gradient(rgba(0,0,0,.18), transparent)' }} />
              <div className="absolute inset-x-0 bottom-0 h-40" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.35))' }} />
              <div className="absolute bottom-[max(28px,env(safe-area-inset-bottom))] left-5 text-white">
                <div className="text-[15px] font-medium text-white/75">{MAP.time}</div>
                <div className="text-[30px] font-bold leading-tight tracking-[-0.02em]">{MAP.title}</div>
              </div>
            </motion.div>
            <div className="pointer-events-none absolute inset-x-3 top-[max(10px,env(safe-area-inset-top))] flex gap-1">
              {[MAP, ...SLIDES].map((s, i) => (
                <div key={s.id} className="h-[3px] flex-1 rounded-full" style={{ background: i === 0 ? 'rgba(120,120,128,.9)' : 'rgba(120,120,128,.25)', mixBlendMode: 'normal' }} />
              ))}
            </div>
            <button type="button" aria-label="Schließen" onClick={close} className="absolute right-3 top-[max(22px,calc(env(safe-area-inset-top)+12px))] flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-xl">
              <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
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
                  <PhotoSlide s={s} active={i === idx} vw={vw} vh={vh} exploring={exploring && i === idx} setExploring={setExploring} />}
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
                  {[MAP, ...SLIDES].map((s, i) => (
                    <div key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
                      <motion.div className="h-full bg-white" initial={false} animate={{ width: i <= idx + 1 ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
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
