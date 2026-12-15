import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, Reorder, useDragControls, useMotionValue } from 'framer-motion'
import { Check, ChevronLeft, Info, Menu, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Türchen 16: Urlaubstag 2 – Miami. Clean & weiß, Apple-Stil.
 * Koffer-Video → Filzkarte frei erkunden, Miami antippen → 5 Bilder (Kamerafahrt zur Sehenswürdigkeit, dann frei zoomen/wischen) → Wünsche & Ranking.
 * Musik A bis zur Karte, Musik B ab South Beach.
 */
const M = './media/miami/'
const MUSIC_A = './media/music/miami-a.mp3'
const MUSIC_B = './media/music/miami-b.mp3'
const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'
const KEY = 'miami-tag2-v5'
const store = () => (isTestMode ? sessionStorage : localStorage)
const SF = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif'
const BLUE = '#007aff'
const EASE = [0.45, 0, 0.2, 1]
const MIAMI = [0.805, 0.618] // Miami-Punkt auf der Karte (relativ)

const MAP = { id: 'naples', title: 'Naples → Miami', time: '09:00', thumb: M + 'map-t.jpg', src: M + 'map-hd.webp' }
// spot: Sehenswürdigkeit [x, y, zoom] relativ zum Bild
const SLIDES = [
  { id: 'beach', src: M + 'southbeach-hd.webp', thumb: M + 'southbeach-t.jpg', title: 'South Beach', time: '11:30', spot: [0.8, 0.45, 2.6], fact: 'Die bunten Rettungstürme entstanden erst, nachdem Hurrikan Andrew 1992 die alten zerstört hatte. Entworfen hat sie Architekt William Lane.' },
  { id: 'design', src: M + 'design-hd.webp', thumb: M + 'design-t.jpg', title: 'Design District', time: '14:00', spot: [0.55, 0.33, 2.6], fact: 'Noch in den 90ern war der Design District ein fast verlassenes Viertel. Heute stehen dort Luxus-Boutiquen und Kunstwerke an fast jeder Ecke.' },
  { id: 'dome', src: M + 'dome-hd.webp', thumb: M + 'dome-t.jpg', title: 'Fly’s Eye Dome', time: '15:30', spot: [0.5, 0.42, 2.2], fact: 'Die Kuppel mit den Glas-Augen ist der „Fly’s Eye Dome“ – 1965 von Buckminster Fuller als Haus der Zukunft erfunden. In Miami ist sie heute der Eingang zu einem Parkhaus.' },
  { id: 'bayfront', src: M + 'bayfront-hd.webp', thumb: M + 'bayfront-t.jpg', title: 'Bayfront Park', time: '17:00', spot: [0.74, 0.28, 2.4], fact: 'Im Bayfront Park steht eine Statue von Julia Tuttle. Sie hat Miami 1896 gegründet – die einzige Großstadt der USA, die von einer Frau gegründet wurde.' },
  { id: 'brickell', src: M + 'brickell-hd.webp', thumb: M + 'brickell-t.jpg', title: 'Dinner in Brickell', time: '19:30', spot: [0.6, 0.3, 2.4], fact: 'Brickell nennen viele das „Manhattan des Südens“: Hier sitzen so viele internationale Banken wie kaum irgendwo sonst in den USA.' },
  { id: 'home', src: M + 'naples-hd.webp', thumb: M + 'naples-t.jpg', title: 'Zurück nach Naples', time: '22:00', spot: [0.6, 0.42, 2.4], fact: 'Den Pier von Naples gibt es seit 1888. Nach Hurrikans wurde er immer wieder neu aufgebaut.' },
]
const BY_ID = Object.fromEntries([MAP, ...SLIDES].map((s) => [s.id, s]))
const N = SLIDES.length // danach: Wünsche

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const haptic = (ms = 8) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* egal */
  }
}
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

// ───────── Geometrie: Bild (3:4) füllt den Bildschirm, Kamera = {x, y, z} ─────────
const dims = (vw, vh) => {
  const iw = vw / vh > 0.75 ? vw : vh * 0.75
  return { iw, ih: iw / 0.75 }
}
const lim = (g, z) => ({ mx: Math.max(0, (z * g.iw - g.vw) / 2), my: Math.max(0, (z * g.ih - g.vh) / 2) })
const fix = (g, c) => {
  const { mx, my } = lim(g, c.z)
  return { x: clamp(c.x, -mx, mx), y: clamp(c.y, -my, my), z: c.z }
}
const focus = (g, fx, fy, z) => fix(g, { x: -z * (fx * g.iw - g.iw / 2), y: -z * (fy * g.ih - g.ih / 2), z })
const toScreen = (g, c, fx, fy) => ({ sx: g.vw / 2 + c.x + c.z * (fx * g.iw - g.iw / 2), sy: g.vh / 2 + c.y + c.z * (fy * g.ih - g.ih / 2) })

/**
 * Frei erkunden: 1 Finger verschieben, 2 Finger zoomen, Doppeltipp zoomen, Mausrad.
 * onOver: horizontaler Überschuss am Bildrand (zum Weiterwischen), onRelease(over, vx), onTap(x, y).
 */
function useExplore({ g, camRef, setCam, zmin, zmax, onOver, onRelease, onTap, enabled = true }) {
  const ptrs = useRef(new Map())
  const st = useRef({ over: 0, moved: 0, t0: 0, lastTap: 0, vx: 0, vy: 0, lt: 0 })
  const anim = useRef(null)
  const stop = () => anim.current?.stop()
  const flyTo = (to, duration = 0.5, ease = EASE) => {
    stop()
    const from = camRef.current
    anim.current = animate(0, 1, {
      duration,
      ease,
      onUpdate: (p) => setCam({ x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p, z: from.z + (to.z - from.z) * p }),
    })
    return anim.current
  }
  const zoomAt = (c, nz, px, py) => {
    // Punkt unter (px, py) bleibt stehen
    const u = (px - g.vw / 2 - c.x) / c.z
    const v = (py - g.vh / 2 - c.y) / c.z
    return fix(g, { x: px - g.vw / 2 - nz * u, y: py - g.vh / 2 - nz * v, z: nz })
  }
  const rel = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { px: e.clientX - r.left, py: e.clientY - r.top }
  }
  const handlers = {
    onPointerDown: (e) => {
      if (!enabled) return
      stop()
      e.currentTarget.setPointerCapture?.(e.pointerId)
      ptrs.current.set(e.pointerId, { px: e.clientX, py: e.clientY })
      if (ptrs.current.size === 1) Object.assign(st.current, { moved: 0, t0: Date.now(), vx: 0, vy: 0, lt: Date.now(), over: 0 })
    },
    onPointerMove: (e) => {
      const prev = ptrs.current.get(e.pointerId)
      if (!prev || !enabled) return
      const px = e.clientX
      const py = e.clientY
      const r = e.currentTarget.getBoundingClientRect()
      const s = st.current
      const c = camRef.current
      if (ptrs.current.size >= 2) {
        const [a0, b0] = [...ptrs.current.values()]
        ptrs.current.set(e.pointerId, { px, py })
        const [a1, b1] = [...ptrs.current.values()]
        const d0 = Math.hypot(a0.px - b0.px, a0.py - b0.py) || 1
        const d1 = Math.hypot(a1.px - b1.px, a1.py - b1.py)
        const m0 = { x: (a0.px + b0.px) / 2, y: (a0.py + b0.py) / 2 }
        const m1 = { x: (a1.px + b1.px) / 2, y: (a1.py + b1.py) / 2 }
        const nz = clamp(c.z * (d1 / d0), zmin, zmax)
        const zc = zoomAt(c, nz, m0.x - r.left, m0.y - r.top)
        setCam(fix(g, { ...zc, x: zc.x + (m1.x - m0.x), y: zc.y + (m1.y - m0.y) }))
        s.moved = 99
        return
      }
      ptrs.current.set(e.pointerId, { px, py })
      const dx = px - prev.px
      const dy = py - prev.py
      s.moved += Math.abs(dx) + Math.abs(dy)
      const now = Date.now()
      const dt = Math.max(8, now - s.lt)
      s.vx = s.vx * 0.4 + ((dx / dt) * 1000) * 0.6
      s.vy = s.vy * 0.4 + ((dy / dt) * 1000) * 0.6
      s.lt = now
      // nicht reingezoomt (Galerie): Wischen blättert direkt wie in der Fotos-App
      if (onOver && c.z <= 1.03) {
        s.over += dx
        onOver(s.over)
        return
      }
      const { mx, my } = lim(g, c.z)
      const virt = c.x + s.over + dx
      const nx = clamp(virt, -mx, mx)
      s.over = onOver ? virt - nx : 0
      onOver?.(s.over)
      setCam({ x: nx, y: clamp(c.y + dy, -my, my), z: c.z })
    },
    onPointerUp: (e) => {
      if (!ptrs.current.has(e.pointerId)) return
      ptrs.current.delete(e.pointerId)
      if (ptrs.current.size > 0) return
      const s = st.current
      const { px, py } = rel(e)
      if (s.moved < 10 && Date.now() - s.t0 < 350) {
        const now = Date.now()
        const c = camRef.current
        if (now - s.lastTap < 320) {
          // Doppeltipp: rein / raus
          s.lastTap = 0
          flyTo(c.z > Math.max(1.4, zmin * 1.4) ? fix(g, { x: 0, y: 0, z: Math.max(1, zmin) }) : zoomAt(c, Math.min(zmax, 2.6), px, py), 0.45)
        } else {
          s.lastTap = now
          onTap?.(px, py)
        }
      }
      // Schwung: nach dem Loslassen weitergleiten
      if (!s.over && s.moved >= 10 && s.moved < 99 && Date.now() - s.lt < 80) {
        const c = camRef.current
        const sp = Math.hypot(s.vx, s.vy)
        if (sp > 150) flyTo(fix(g, { x: c.x + s.vx * 0.28, y: c.y + s.vy * 0.28, z: c.z }), Math.min(0.9, 0.35 + sp / 4000), [0.15, 0.7, 0.3, 1])
      }
      if (onRelease) onRelease(s.over, s.vx)
      s.over = 0
    },
    onPointerCancel: (e) => {
      ptrs.current.delete(e.pointerId)
      if (onRelease) onRelease(0, 0)
      st.current.over = 0
    },
    onWheel: (e) => {
      if (!enabled) return
      stop()
      const { px, py } = rel(e)
      const c = camRef.current
      setCam(zoomAt(c, clamp(c.z * Math.exp(-e.deltaY * 0.0022), zmin, zmax), px, py))
    },
  }
  return { handlers, flyTo, stop }
}

const tf = (c) => `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.z})`
function Picture({ src, g, cam, alt, imgRef, live = true }) {
  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      draggable={false}
      decoding="async"
      className="pointer-events-none absolute select-none"
      style={{ width: g.iw, height: g.ih, left: (g.vw - g.iw) / 2, top: (g.vh - g.ih) / 2, transform: tf(cam), transformOrigin: '50% 50%', maxWidth: 'none', willChange: live ? 'transform' : 'auto' }}
    />
  )
}

// ───────── Karte: frei erkunden, Miami antippen ─────────
function MapExplore({ vw, vh, onMiami }) {
  const g = { vw, vh, ...dims(vw, vh) }
  const z0 = Math.min(1, vw / g.iw, vh / g.ih) * 0.96
  const camRef = useRef({ x: 0, y: 0, z: z0 })
  const imgRef = useRef(null)
  const blinkRef = useRef(null)
  // direkt am DOM bewegen (kein React-Neuaufbau pro Frame → flüssig)
  const setCam = (c) => {
    camRef.current = c
    if (imgRef.current) imgRef.current.style.transform = tf(c)
    const m = toScreen(g, c, MIAMI[0], MIAMI[1])
    if (blinkRef.current) {
      blinkRef.current.style.left = `${m.sx - 28}px`
      blinkRef.current.style.top = `${m.sy - 28}px`
    }
  }
  const ex = useExplore({
    g,
    camRef,
    setCam,
    zmin: z0,
    zmax: 5,
    onTap: (px, py) => {
      const c = camRef.current
      const m = toScreen(g, c, MIAMI[0] + 0.02, MIAMI[1])
      if (Math.hypot(px - m.sx, py - m.sy) < Math.max(46, 26 * c.z)) {
        haptic(15)
        onMiami()
      }
    },
  })
  // langsam von ganz außen reinzoomen
  useEffect(() => {
    const t = setTimeout(() => ex.flyTo(focus(g, 0.24, 0.51, 1.9), 3.2), 900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const m = toScreen(g, camRef.current, MIAMI[0], MIAMI[1])
  return (
    <div className="absolute inset-0 touch-none overflow-hidden bg-white" {...ex.handlers}>
      <Picture src={MAP.src} g={g} cam={camRef.current} imgRef={imgRef} alt="Karte von Südflorida" />
      {/* Miami blinkt ab und zu ganz leicht auf */}
      <motion.div
        ref={blinkRef}
        className="pointer-events-none absolute h-14 w-14 rounded-full"
        style={{
          left: m.sx - 28,
          top: m.sy - 28,
          background: 'rgba(255,255,255,.28)',
          backdropFilter: 'blur(10px) saturate(180%)',
          WebkitBackdropFilter: 'blur(10px) saturate(180%)',
          border: '1px solid rgba(255,255,255,.7)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,.8), 0 6px 18px rgba(0,0,0,.15)',
        }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: [0, 0.95, 0], scale: [0.7, 1.05, 1.25] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2.6, delay: 4.4, ease: 'easeOut' }}
      />
    </div>
  )
}

// ───────── Bilder-Galerie: Kamerafahrt zur Sehenswürdigkeit, dann frei ─────────
function Gallery({ vw, vh, idx, setIdx, children }) {
  const g = { vw, vh, ...dims(vw, vh) }
  const camRef = useRef({ x: 0, y: 0, z: 1 })
  const imgRef = useRef(null)
  const prevImg = useRef(null)
  const setCam = (c) => {
    camRef.current = c
    if (imgRef.current) imgRef.current.style.transform = tf(c)
  }
  const tx = useMotionValue(-idx * vw)
  const goTo = (n) => {
    const t = clamp(n, 0, N)
    if (t !== idx) haptic(8)
    setIdx(t)
    animate(tx, -t * vw, { type: 'spring', stiffness: 300, damping: 34 })
  }
  const active = idx < N
  const ex = useExplore({
    g,
    camRef,
    setCam,
    zmin: 1,
    zmax: 4,
    enabled: active,
    onOver: (over) => tx.set(-idx * vw + (over > 0 ? Math.min(over, vw) : Math.max(over, -vw)) * 0.75),
    onRelease: (over, vx) => {
      if (over < -vw * 0.18 || (over < -12 && vx < -350)) goTo(idx + 1)
      else if (over > vw * 0.18 || (over > 12 && vx > 350)) goTo(idx - 1)
      else animate(tx, -idx * vw, { type: 'spring', stiffness: 400, damping: 36 })
    },
  })
  // neues Bild: kurze Kamerafahrt zur Sehenswürdigkeit und zurück, danach frei
  useEffect(() => {
    // vorheriges Bild zurücksetzen
    if (prevImg.current && prevImg.current !== imgRef.current) prevImg.current.style.transform = tf({ x: 0, y: 0, z: 1 })
    prevImg.current = imgRef.current
    if (!active) return undefined
    setCam({ x: 0, y: 0, z: 1 })
    const s = SLIDES[idx]
    let alive = true
    const t = setTimeout(async () => {
      await ex.flyTo(focus(g, s.spot[0], s.spot[1], s.spot[2]), 2.4)
      if (!alive) return
      await new Promise((r) => setTimeout(r, 900))
      if (alive) ex.flyTo(focus(g, 0.5, 0.5, 1), 1.9)
    }, 450)
    return () => {
      alive = false
      clearTimeout(t)
      ex.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])
  useEffect(() => {
    tx.set(-idx * vw)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vw])

  const rest = { x: 0, y: 0, z: 1 }
  return (
    <motion.div className="absolute left-0 top-0 h-full" style={{ width: (N + 1) * vw, x: tx }}>
      {SLIDES.map((s, i) => (
        <div key={s.id} className="absolute top-0 h-full touch-none overflow-hidden bg-white" style={{ left: i * vw, width: vw }} {...(i === idx ? ex.handlers : {})}>
          {Math.abs(i - idx) <= 1 && <Picture src={s.src} g={g} cam={rest} imgRef={i === idx ? imgRef : undefined} live={i === idx} alt={s.title} />}
        </div>
      ))}
      <div className="absolute top-0 h-full" style={{ left: N * vw, width: vw }}>
        {idx >= N - 1 && children(() => goTo(N - 1))}
      </div>
    </motion.div>
  )
}

// ───────── Ende: Wünsche & Ranking ─────────
function Row({ id, item, last }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} className="relative bg-white" whileDrag={{ scale: 1.02, zIndex: 5, boxShadow: '0 10px 30px rgba(0,0,0,.14)', borderRadius: 12 }}>
      <div className="flex items-center gap-3 py-2.5 pl-4 pr-2">
        <img src={item.thumb} alt="" draggable={false} className="h-11 w-11 shrink-0 rounded-[9px] object-cover" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[17px] text-black">{item.title}</div>
          <div className="truncate text-[13px] text-[#8e8e93]">{item.time}</div>
        </div>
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
      {!last && <div className="ml-[74px] h-px bg-[#e5e5ea]" />}
    </Reorder.Item>
  )
}

function Wishes({ st, setSt, onBack, onClose }) {
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState(false)
  const order = st.order.filter((id) => BY_ID[id])
  const edit = (f) => setSt((o) => ({ ...f(o), sent: false }))
  const send = async () => {
    setSending(true)
    setErr(false)
    const body = `Angelinas Wünsche für Miami:\n${st.wish.trim() || '–'}\n\nVorfreude-Ranking:\n${order.map((id, i) => `${i + 1}. ${BY_ID[id].title}`).join('\n')}`
    try {
      await fetch(`${NTFY}?title=${encodeURIComponent('Miami-Tag: Wünsche von Angelina')}&tags=palm_tree`, { method: 'POST', body })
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
        <h1 className="mt-1 text-[34px] font-bold leading-tight tracking-[-0.02em] text-black">Und du?</h1>
        <p className="mt-1 text-[15px] leading-snug text-[#8e8e93]">Das war nur die grobe Route – den genauen Plan gibt’s noch. Sag mir den Rest.</p>

        <div className="mt-6 px-4 text-[13px] uppercase tracking-[0.02em] text-[#8e8e93]">Deine Wünsche</div>
        <div className="mt-1.5 rounded-[12px] bg-white px-4 py-3">
          <textarea
            value={st.wish}
            onChange={(e) => edit((o) => ({ ...o, wish: e.target.value }))}
            rows={4}
            maxLength={600}
            placeholder="Was willst du in Miami unbedingt machen, essen, sehen?"
            className="w-full resize-none bg-transparent text-[17px] leading-snug outline-none placeholder:text-[#c7c7cc]"
          />
        </div>

        <div className="mt-6 px-4 text-[13px] uppercase tracking-[0.02em] text-[#8e8e93]">Worauf freust du dich am meisten?</div>
        <div className="mt-1.5 overflow-hidden rounded-[12px] bg-white">
          <Reorder.Group axis="y" values={order} onReorder={(o) => edit((x) => ({ ...x, order: o }))}>
            {order.map((id, i) => (
              <Row key={id} id={id} item={BY_ID[id]} last={i === order.length - 1} />
            ))}
          </Reorder.Group>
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
const fresh = () => ({ order: [MAP, ...SLIDES].map((s) => s.id), wish: '', sent: false, done: false })

export default function MiamiDay2Door() {
  const navigate = useNavigate()
  const music = useMusic()
  // Ein einziges Audio-Element für beide Lieder (iOS-sicher), mit Wächter, der es bei Unterbrechung wieder startet
  const audioRef = useRef(null)
  const want = useRef(null) // null | 'a' | 'b'
  useEffect(() => {
    const a = new Audio()
    a.preload = 'auto'
    a.loop = true
    a.setAttribute('playsinline', '')
    a.src = MUSIC_A
    audioRef.current = a
    if (isTestMode) window.__miamiAudio = a
    const onEnded = () => {
      if (!want.current) return
      a.currentTime = 0
      a.play().catch(() => {})
    }
    a.addEventListener('ended', onEnded)
    const guard = setInterval(() => {
      if (want.current && a.paused && !document.hidden) a.play().catch(() => {})
    }, 1200)
    const onVis = () => {
      if (!document.hidden && want.current && a.paused) a.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVis)
    // Lied B und Bilder schon in den Cache holen
    fetch(MUSIC_B).catch(() => {})
    ;[MAP.src, SLIDES[0].src].forEach((src) => {
      const i = new Image()
      i.decoding = 'async'
      i.src = src
    })
    return () => {
      want.current = null
      clearInterval(guard)
      document.removeEventListener('visibilitychange', onVis)
      a.removeEventListener('ended', onEnded)
      a.pause()
      a.src = ''
      music.resumeFromMedia()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const startMusic = (which = 'a') => {
    music.play()
    music.pauseForMedia()
    if (which === 'b') return toB()
    want.current = 'a'
    audioRef.current?.play().catch(() => {})
  }
  const toB = () => {
    const a = audioRef.current
    if (!a || want.current === 'b') return
    want.current = 'b'
    a.src = MUSIC_B
    a.loop = true
    a.play().catch(() => {})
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
  const [phase, setPhase] = useState('start') // start | intro | map | slides
  const [idx, setIdx] = useState(0)
  const [fact, setFact] = useState(false)
  useEffect(() => {
    if (idx === N) setSt((o) => ({ ...o, done: true }))
  }, [idx])

  useEffect(() => {
    if (phase !== 'map' && phase !== 'intro') return undefined
    const t = setTimeout(() => {
      SLIDES.slice(1).forEach((s) => {
        const i = new Image()
        i.decoding = 'async'
        i.src = s.src
      })
    }, 1200)
    return () => clearTimeout(t)
  }, [phase])

  const close = () => navigate('/')
  const cur = idx < N ? SLIDES[idx] : null
  const bars = (active) => (
    <div className="pointer-events-none absolute inset-x-3 top-[max(10px,env(safe-area-inset-top))] flex gap-1">
      {[MAP, ...SLIDES].map((s, i) => (
        <div key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
          <motion.div className="h-full bg-white" initial={false} animate={{ width: i <= active ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
        </div>
      ))}
    </div>
  )
  const closeBtn = (
    <button type="button" aria-label="Schließen" onClick={close} className="absolute right-3 top-[max(22px,calc(env(safe-area-inset-top)+12px))] flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-xl">
      <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
    </button>
  )
  const caption = (item) => (
    <AnimatePresence mode="wait">
      <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="pointer-events-none absolute bottom-[max(28px,env(safe-area-inset-bottom))] left-5 right-20 text-white">
        <div className="text-[15px] font-medium text-white/75">{item.time}</div>
        <div className="text-[30px] font-bold leading-tight tracking-[-0.02em]" style={{ textShadow: '0 1px 12px rgba(0,0,0,.2)' }}>
          {item.title}
        </div>
      </motion.div>
    </AnimatePresence>
  )
  const shades = (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28" style={{ background: 'linear-gradient(rgba(0,0,0,.2), transparent)' }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.38))' }} />
    </>
  )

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
                startMusic('a')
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
                  startMusic('b')
                  setIdx(N)
                  setPhase('slides')
                }}
                className="mt-4 text-[15px]"
                style={{ color: BLUE }}
              >
                Zu deinen Wünschen
              </button>
            )}
          </motion.div>
        )}

        {/* ───── Koffer-Video ───── */}
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-x-0 bottom-0 bg-white" style={{ top }}>
            <video src={M + 'intro.mp4'} poster={M + 'intro-poster.jpg'} autoPlay muted playsInline onEnded={() => setPhase('map')} className="h-full w-full object-cover" />
            <button type="button" onClick={() => setPhase('map')} className="absolute bottom-[max(24px,env(safe-area-inset-bottom))] right-5 rounded-full bg-black/25 px-4 py-2 text-[15px] font-medium text-white backdrop-blur-xl">
              Überspringen
            </button>
          </motion.div>
        )}

        {/* ───── Karte ───── */}
        {phase === 'map' && (
          <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.6 }} className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top }}>
            <MapExplore
              vw={vw}
              vh={vh}
              onMiami={() => {
                toB()
                setIdx(0)
                setPhase('slides')
              }}
            />
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.6, duration: 0.8 }} className="pointer-events-none absolute inset-0">
              {shades}
              {bars(0)}
              {caption(MAP)}
            </motion.div>
            {closeBtn}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ───── Bilder ───── */}
      {phase === 'slides' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top }}>
          <Gallery vw={vw} vh={vh} idx={idx} setIdx={setIdx}>
            {(back) => <Wishes st={st} setSt={setSt} onBack={back} onClose={close} />}
          </Gallery>
          <AnimatePresence>
            {cur && (
              <motion.div key="ui" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="pointer-events-none absolute inset-0">
                {shades}
                {bars(idx + 1)}
                {caption(cur)}
              </motion.div>
            )}
          </AnimatePresence>
          {cur && (
            <>
              {closeBtn}
              <button type="button" aria-label="Info" onClick={() => setFact(true)} className="absolute bottom-[max(30px,calc(env(safe-area-inset-bottom)+4px))] right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xl">
                <Info className="h-[22px] w-[22px]" strokeWidth={2.2} />
              </button>
            </>
          )}

          {/* Info-Sheet */}
          <AnimatePresence>
            {fact && cur && <motion.div key="bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFact(false)} className="absolute inset-0 bg-black/25" />}
            {fact && cur && (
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
