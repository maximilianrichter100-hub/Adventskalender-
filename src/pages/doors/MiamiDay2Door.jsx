import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, Reorder, useDragControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Check, ChevronLeft, ChevronRight, GripVertical, Pencil, Plus, Send, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Türchen: Urlaubstag 2 – Miami. Eigene Filz-Welt (bildschirmfüllend).
 * Intro-Video → Tag-2-Titel → 6 Stationen zum Durchwischen (mit Fun Facts) → Ranking + Ideen → an Maxi senden.
 */
const M = './media/miami/'
const LOOP = './media/music/miami-loop.mp3'
const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'
const KEY = 'miami-tag2-v1'
const store = () => (isTestMode ? sessionStorage : localStorage)

const STOPS = [
  {
    id: 'naples', no: '01', time: '09:00', title: 'Abfahrt in Naples', kind: 'map', img: M + 'map.jpg', thumb: M + 'map.jpg',
    text: 'Kaffee to go, Musik an, Verdeck auf – quer durch die Everglades bis an die Ostküste.',
    fact: 'Die I-75 durch die Everglades heißt „Alligator Alley“. Unter ihr gibt es über 30 Unterführungen nur für Tiere – damit Florida-Panther sicher auf die andere Seite kommen.',
  },
  {
    id: 'beach', no: '02', time: '11:30', title: 'South Beach', kind: 'img', img: M + 'southbeach.jpg', thumb: M + 'southbeach.jpg',
    text: 'Ocean Drive, pastellfarbene Art-Deco-Häuser, Füße in den Sand – und ein Foto vor dem buntesten Rettungsturm.',
    fact: 'Die bunten Rettungstürme gibt es erst seit den 90ern: Hurrikan Andrew hat 1992 die alten zerstört, danach hat Architekt William Lane die neuen entworfen. Heute sind sie ein Wahrzeichen.',
  },
  {
    id: 'design', no: '03', time: '14:00', title: 'Design District', kind: 'video', src: M + 'design.mp4', poster: M + 'design-poster.jpg', thumb: M + 'design-poster.jpg',
    text: 'Shoppen zwischen Kunst und Palmen. Du suchst aus, ich trag die Tüten.',
    fact: 'Die runde Kuppel mit den Glas-Augen ist der „Fly’s Eye Dome“ – 1965 von Buckminster Fuller als Haus der Zukunft erfunden. In Miami ist sie heute der Eingang zu einem Parkhaus.',
  },
  {
    id: 'bayside', no: '04', time: '17:00', title: 'Bayside & Riesenrad', kind: 'video', src: M + 'bayside.mp4', poster: M + 'bayside-poster.jpg', thumb: M + 'bayside-poster.jpg',
    text: 'Smoothie in der Hand, Blick aufs Wasser – und dann ab ins Riesenrad, wenn die Sonne untergeht.',
    fact: 'Das Riesenrad „Skyviews“ ist 54 Meter hoch und hat 42 Gondeln mit Klimaanlage. Eine VIP-Gondel hat sogar einen Glasboden.',
  },
  {
    id: 'brickell', no: '05', time: '19:30', title: 'Dinner in Brickell', kind: 'img', img: M + 'brickell.jpg', thumb: M + 'brickell.jpg',
    text: 'Ein Tisch direkt am Wasser, Lichterketten in den Palmen und die Skyline nur für uns.',
    fact: 'Miami ist die einzige große Stadt der USA, die von einer Frau gegründet wurde: Julia Tuttle, 1896. Sie hat so lange Briefe geschrieben, bis die Eisenbahn bis nach Miami gebaut wurde.',
  },
  {
    id: 'home', no: '06', time: '22:00', title: 'Rückfahrt nach Naples', kind: 'img', img: M + 'naples.jpg', thumb: M + 'naples.jpg',
    text: 'Verdeck offen, Sterne über uns, du neben mir – und am Ende wartet der Pier von Naples.',
    fact: 'Der Pier von Naples wurde 1888 gebaut – als Anlegestelle für Schiffe mit Waren und Gästen. Nach Hurrikans wurde er immer wieder neu aufgebaut.',
  },
]
const BY_ID = Object.fromEntries(STOPS.map((s) => [s.id, s]))

const C = { ink: '#3b2f2a', sand: '#f3ead8', coral: '#ec7f63', teal: '#5fb3ad', sky: '#9fd0e8', sun: '#f6c85f', pink: '#f3a6b8', leaf: '#5f9a55' }
const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25 0 0 0 0 .18 0 0 0 0 .1 0 0 0 .5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
const FIBER =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.02 .09' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .35 0'/></filter><rect width='100%' height='100%' filter='url(%23f)'/></svg>\")"

const CSS = `
.mf-felt{position:relative;background-image:${NOISE};background-size:180px 180px}
.mf-stitch:after{content:'';position:absolute;inset:7px;border:2px dashed rgba(255,255,255,.75);border-radius:inherit;pointer-events:none}
.mf-stitch-d:after{content:'';position:absolute;inset:6px;border:2px dashed rgba(59,47,42,.28);border-radius:inherit;pointer-events:none}
.mf-h{font-family:Nunito,system-ui,sans-serif;font-weight:900;letter-spacing:-.01em}
.mf-hand{font-family:Caveat,cursive;font-weight:700}
`

function haptic(ms = 8) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* egal */
  }
}

// ───────── Filz-Deko ─────────
function FeltDefs() {
  return (
    <svg width="0" height="0" className="absolute">
      <defs>
        <filter id="mfFuzz" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="3.2" />
        </filter>
      </defs>
    </svg>
  )
}

function Sun({ size = 86, style }) {
  return (
    <motion.svg width={size} height={size} viewBox="0 0 100 100" style={style} animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
      <g filter="url(#mfFuzz)">
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="47" y="2" width="6" height="16" rx="3" fill="#f9d978" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="28" fill={C.sun} />
        <circle cx="50" cy="50" r="22" fill="none" stroke="#fff6d8" strokeWidth="1.6" strokeDasharray="4 4" />
      </g>
    </motion.svg>
  )
}

function Cloud({ w = 120, style, dur = 40, delay = 0 }) {
  return (
    <motion.svg width={w} height={w * 0.5} viewBox="0 0 120 60" style={{ position: 'absolute', ...style }} animate={{ x: [0, 30, 0] }} transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay }}>
      <g filter="url(#mfFuzz)" fill="#fffdf7">
        <circle cx="35" cy="36" r="18" />
        <circle cx="60" cy="26" r="22" />
        <circle cx="86" cy="36" r="17" />
        <rect x="20" y="34" width="82" height="20" rx="10" />
      </g>
    </motion.svg>
  )
}

function Palm({ h = 170, flip = false, style }) {
  return (
    <motion.svg width={h * 0.7} height={h} viewBox="0 0 70 100" style={{ position: 'absolute', transformOrigin: '50% 100%', ...style }} animate={{ rotate: flip ? [2, -2, 2] : [-2, 2, -2] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
      <g filter="url(#mfFuzz)" transform={flip ? 'translate(70 0) scale(-1 1)' : undefined}>
        <path d="M33 100 C33 72 36 48 44 26" stroke="#9a6a44" strokeWidth="7" fill="none" strokeLinecap="round" />
        {[30, 44, 58, 72, 86].map((y) => (
          <path key={y} d={`M${31 + (100 - y) * 0.08} ${y} l7 -2`} stroke="#7d5235" strokeWidth="1.6" strokeLinecap="round" />
        ))}
        {[
          'M44 26 C30 14 14 16 4 30 C18 24 30 24 44 26',
          'M44 26 C40 8 26 2 14 6 C26 10 36 16 44 26',
          'M44 26 C52 8 66 6 70 14 C60 14 50 18 44 26',
          'M44 26 C60 20 70 30 68 44 C60 34 52 30 44 26',
          'M44 26 C40 34 30 44 22 46 C28 36 34 30 44 26',
        ].map((d, i) => (
          <path key={i} d={d} fill={i % 2 ? '#6aa75d' : C.leaf} />
        ))}
      </g>
    </motion.svg>
  )
}

function FeltHeart({ size = 22, color = C.coral, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 30" style={style}>
      <path filter="url(#mfFuzz)" d="M16 28 C6 20 1 14 1 8.5 C1 4 4.5 1 8.5 1 C12 1 14.5 3 16 5.5 C17.5 3 20 1 23.5 1 C27.5 1 31 4 31 8.5 C31 14 26 20 16 28Z" fill={color} />
      <path d="M16 24 C8 18 4.5 13.5 4.5 9 C4.5 6.2 6.6 4.4 9 4.4" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="1.3" strokeDasharray="2.5 2.5" />
    </svg>
  )
}

function FeltButton({ children, onClick, color = C.coral, className = '', disabled, ...rest }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95, y: 2 }}
      onClick={onClick}
      disabled={disabled}
      className={`mf-felt mf-stitch mf-h relative rounded-full px-7 py-3.5 text-[17px] text-white disabled:opacity-50 ${className}`}
      style={{ backgroundColor: color, boxShadow: '0 5px 0 rgba(59,47,42,.28), 0 10px 22px rgba(59,47,42,.18)' }}
      {...rest}
    >
      <span className="relative z-[1] flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  )
}

// ───────── Karte: Auto von Naples nach Miami ziehen ─────────
const ROUTE = 'M200 606 C 290 650, 400 692, 505 718 S 650 742, 724 742'
function DriveMap({ arrived, onArrive }) {
  const pathRef = useRef(null)
  const svgRef = useRef(null)
  const [pts, setPts] = useState([])
  const [t, setT] = useState(arrived ? 1 : 0)
  const dragging = useRef(false)
  useEffect(() => {
    const p = pathRef.current
    if (!p) return
    const L = p.getTotalLength()
    setPts(Array.from({ length: 161 }, (_, i) => p.getPointAtLength((L * i) / 160)))
  }, [])
  const idx = Math.round(t * 160)
  const cur = pts[idx] || { x: 200, y: 606 }
  const nxt = pts[Math.min(160, idx + 3)] || cur
  const prv = pts[Math.max(0, idx - 3)] || cur
  const ang = (Math.atan2(nxt.y - prv.y, nxt.x - prv.x) * 180) / Math.PI

  const move = (e) => {
    if (!dragging.current || !pts.length || arrived) return
    const svg = svgRef.current
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(svg.getScreenCTM().inverse())
    let best = 0
    let bd = Infinity
    pts.forEach((q, i) => {
      const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2
      if (d < bd) {
        bd = d
        best = i
      }
    })
    const nt = best / 160
    if (nt > t && nt - t < 0.3) {
      if (Math.floor(nt * 10) !== Math.floor(t * 10)) haptic(6)
      setT(nt)
      if (nt >= 0.97) {
        setT(1)
        dragging.current = false
        onArrive()
      }
    }
  }
  const L = pts.length ? 1 : 0
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 900 1200"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full touch-none"
      onPointerDown={(e) => {
        if (arrived) return
        dragging.current = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
        move(e)
      }}
      onPointerMove={move}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <image href={M + 'map.jpg'} x="0" y="0" width="900" height="1200" preserveAspectRatio="xMidYMid slice" />
      <path ref={pathRef} d={ROUTE} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="13" strokeLinecap="round" strokeDasharray="2 16" />
      {L > 0 && <path d={ROUTE} fill="none" stroke={C.coral} strokeWidth="9" strokeLinecap="round" strokeDasharray="14 9" pathLength="1000" style={{ strokeDasharray: `${t * 1000} 1000` }} />}
      {/* Ziel */}
      <motion.g animate={arrived ? { scale: [1, 1.35, 1] } : { scale: [1, 1.12, 1] }} transition={{ duration: arrived ? 0.6 : 1.4, repeat: arrived ? 0 : Infinity }} style={{ transformOrigin: '724px 742px', transformBox: 'view-box' }}>
        <circle cx="724" cy="742" r="20" fill={C.sun} stroke="#fff" strokeWidth="4" />
        <path d="M716 742 l6 6 l11 -13" fill="none" stroke={arrived ? C.ink : 'transparent'} strokeWidth="4" strokeLinecap="round" />
      </motion.g>
      {/* Wir zwei als Pin */}
      <g transform={`translate(${cur.x} ${cur.y})`}>
        {!arrived && t < 0.02 && (
          <motion.circle r="46" fill="none" stroke="#fff" strokeWidth="4" animate={{ r: [40, 62], opacity: [0.9, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />
        )}
        <g transform={`rotate(${Math.max(-25, Math.min(25, ang)) * 0.4})`}>
          <ellipse cx="0" cy="38" rx="40" ry="8" fill="rgba(0,0,0,.18)" />
          <rect x="-50" y="-30" width="100" height="62" rx="31" fill="#fffaf0" stroke={C.coral} strokeWidth="5" />
          <rect x="-43" y="-23" width="86" height="48" rx="24" fill="none" stroke="rgba(236,127,99,.55)" strokeWidth="2" strokeDasharray="5 5" />
          <image href="./media/ranking/maxi.png" x="-46" y="-30" width="50" height="58" preserveAspectRatio="xMidYMid meet" />
          <image href="./media/ranking/angelina.png" x="-4" y="-30" width="50" height="58" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
      {!arrived && t < 0.05 && (
        <motion.g animate={{ x: [0, 40, 0], opacity: [1, 0.6, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <rect x="190" y="470" width="300" height="64" rx="32" fill={C.ink} opacity=".85" />
          <text x="340" y="512" textAnchor="middle" fill="#fff" style={{ font: '900 30px Nunito, sans-serif' }}>
            Zieh uns nach Miami →
          </text>
        </motion.g>
      )}
    </svg>
  )
}

// ───────── Fun-Fact-Zettel ─────────
function FactTag({ fact, open, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={() => {
        if (!open) {
          haptic(12)
          onOpen()
        }
      }}
      className="mf-felt mf-stitch-d relative w-full rounded-[16px] px-4 py-3 text-left"
      style={{ backgroundColor: open ? '#fff3c7' : '#fbe6a8', boxShadow: '0 3px 0 rgba(59,47,42,.18)', transformPerspective: 700 }}
      animate={{ rotateX: open ? [70, 0] : 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="relative z-[1]">
        <div className="mf-h flex items-center gap-2 text-[12px] uppercase tracking-[0.16em]" style={{ color: '#a5762a' }}>
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z" fill={C.sun} stroke="#a5762a" strokeWidth="1.6" />
            <path d="M9 20h6M10 22.5h4" stroke="#a5762a" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          Wusstest du?
          {!open && <span className="ml-auto normal-case tracking-normal">antippen</span>}
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="overflow-hidden pt-1.5 text-[14px] font-semibold leading-snug" style={{ color: C.ink, fontFamily: 'Nunito, sans-serif' }}>
              {fact}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  )
}

// ───────── eine Station ─────────
function StopCard({ stop, st, setSt, dir, onSwipe, active }) {
  const vref = useRef(null)
  const isMap = stop.kind === 'map'
  const canDrag = !isMap || st.arrived
  useEffect(() => {
    const v = vref.current
    if (!v) return
    if (active) v.play().catch(() => {})
    else v.pause()
  }, [active])
  return (
    <motion.div
      custom={dir}
      variants={{ enter: (d = 1) => ({ x: (d || 1) * 380, opacity: 0, rotate: (d || 1) * 5 }), center: { x: 0, opacity: 1, rotate: 0 }, exit: (d = 1) => ({ x: -(d || 1) * 380, opacity: 0, rotate: -(d || 1) * 5 }) }}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      drag={canDrag ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.55}
      onDragEnd={(e, i) => {
        if (i.offset.x < -70 || i.velocity.x < -450) onSwipe(1)
        else if (i.offset.x > 70 || i.velocity.x > 450) onSwipe(-1)
      }}
      className="absolute inset-0 flex flex-col"
    >
      <div className="mf-felt mf-stitch-d flex min-h-0 flex-1 flex-col rounded-[26px] p-3" style={{ backgroundColor: '#fffaf0', boxShadow: '0 6px 0 rgba(59,47,42,.12), 0 18px 40px rgba(59,47,42,.16)' }}>
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[20px]" style={{ background: '#e9dcc3' }}>
          {isMap ? (
            <DriveMap
              arrived={st.arrived}
              onArrive={() => {
                haptic(30)
                confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 }, colors: [C.coral, C.sun, C.teal, C.pink], zIndex: 200 })
                setSt((o) => ({ ...o, arrived: true, facts: { ...o.facts, naples: true } }))
              }}
            />
          ) : stop.kind === 'video' ? (
            <video ref={vref} src={stop.src} poster={stop.poster} muted loop playsInline autoPlay preload="auto" className="pointer-events-none h-full w-full object-cover" style={{ objectPosition: 'center top' }} />
          ) : (
            <img src={stop.img} alt={stop.title} draggable={false} className="pointer-events-none h-full w-full object-cover" style={{ objectPosition: 'center top' }} />
          )}
          {isMap && st.arrived && (
            <div className="pointer-events-none absolute inset-x-0 top-[10%] flex justify-center">
              <motion.div initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }} className="mf-felt mf-stitch mf-h whitespace-nowrap rounded-[14px] px-5 py-2.5 text-[20px] text-white" style={{ backgroundColor: C.teal, boxShadow: '0 4px 0 rgba(0,0,0,.18)' }}>
                <span className="relative z-[1]">Welcome to Miami!</span>
              </motion.div>
            </div>
          )}
        </div>
        <div className="shrink-0 px-1.5 pt-3">
          <div className="flex items-center gap-2">
            <span className="mf-h rounded-full px-2.5 py-0.5 text-[12px] text-white" style={{ backgroundColor: C.teal }}>
              {stop.time} Uhr
            </span>
            <span className="mf-h text-[12px] uppercase tracking-[0.18em]" style={{ color: 'rgba(59,47,42,.45)' }}>
              Station {stop.no}
            </span>
          </div>
          <h2 className="mf-h mt-1 text-[24px] leading-tight" style={{ color: C.ink }}>
            {stop.title}
          </h2>
          <p className="mf-hand mt-0.5 text-[21px] leading-[1.15]" style={{ color: '#5b4a40' }}>
            {stop.text}
          </p>
          <div className="mt-2.5">
            {isMap && !st.arrived ? (
              <div className="mf-h rounded-[16px] border-2 border-dashed px-4 py-3 text-center text-[14px]" style={{ borderColor: 'rgba(59,47,42,.25)', color: 'rgba(59,47,42,.6)' }}>
                Zieh uns erst nach Miami, dann gibt’s den Fun Fact
              </div>
            ) : (
              <FactTag fact={stop.fact} open={!!st.facts[stop.id]} onOpen={() => setSt((o) => ({ ...o, facts: { ...o.facts, [stop.id]: true } }))} />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ───────── Ranking am Ende ─────────
function RankRow({ id, i, item, note, onNote, editing, setEditing, onRemove }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} whileDrag={{ scale: 1.03, zIndex: 5, boxShadow: '0 14px 28px rgba(59,47,42,.25)' }} className="mf-felt relative select-none rounded-[18px]" style={{ backgroundColor: '#fffaf0', boxShadow: '0 3px 0 rgba(59,47,42,.12)' }}>
      <div className="flex items-center gap-2.5 p-2">
        <div
          onPointerDown={(e) => {
            e.preventDefault()
            controls.start(e)
            haptic(8)
          }}
          className="flex shrink-0 cursor-grab touch-none items-center gap-2 active:cursor-grabbing"
        >
          <div className="mf-h flex h-8 w-8 items-center justify-center rounded-full text-[15px] text-white" style={{ backgroundColor: i === 0 ? C.coral : i === 1 ? C.teal : '#c9b79a' }}>
            {i + 1}
          </div>
          {item.thumb ? (
            <img src={item.thumb} alt="" draggable={false} className="h-11 w-11 rounded-[12px] object-cover" style={{ objectPosition: 'center 30%' }} />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-[12px]" style={{ backgroundColor: '#fbe6a8' }}>
              <FeltHeart size={22} />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mf-h truncate text-[15px]" style={{ color: C.ink }}>
            {item.title}
          </div>
          {note && !editing && <div className="mf-hand truncate text-[17px] leading-tight" style={{ color: '#7a6455' }}>„{note}“</div>}
          {!note && !editing && <div className="truncate text-[11.5px] font-bold" style={{ color: 'rgba(59,47,42,.4)', fontFamily: 'Nunito' }}>{item.custom ? 'Deine Idee' : `${item.time} Uhr`}</div>}
        </div>
        <button type="button" aria-label="Kommentar" onClick={() => setEditing(editing ? null : id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: editing ? C.teal : 'rgba(59,47,42,.07)', color: editing ? '#fff' : C.ink }}>
          {editing ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
        </button>
        <div
          onPointerDown={(e) => {
            e.preventDefault()
            controls.start(e)
            haptic(8)
          }}
          className="cursor-grab touch-none px-0.5"
        >
          <GripVertical className="h-5 w-5" style={{ color: 'rgba(59,47,42,.35)' }} />
        </div>
      </div>
      <AnimatePresence initial={false}>
        {editing && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden px-2 pb-2">
            <textarea
              autoFocus
              rows={2}
              value={note || ''}
              onChange={(e) => onNote(e.target.value)}
              placeholder="Was willst du hier unbedingt machen?"
              className="mf-hand w-full resize-none rounded-[12px] border-2 border-dashed bg-white/70 px-3 py-2 text-[19px] leading-tight outline-none"
              style={{ borderColor: 'rgba(95,179,173,.6)', color: C.ink }}
            />
            {item.custom && (
              <button type="button" onClick={onRemove} className="text-[12px] font-bold underline" style={{ color: 'rgba(59,47,42,.5)', fontFamily: 'Nunito' }}>
                Idee entfernen
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  )
}

const freshState = () => ({ arrived: false, facts: {}, order: STOPS.map((s) => s.id), ideas: [], notes: {}, finale: false, sent: false })

export default function MiamiDay2Door() {
  const navigate = useNavigate()
  const music = useMusic()
  const loopRef = useRef(null)
  const introRef = useRef(null)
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
  useEffect(() => {
    try {
      store().setItem(KEY, JSON.stringify(st))
    } catch {
      /* egal */
    }
  }, [st])

  const [phase, setPhase] = useState('start') // start | intro | title | trip | finale
  const [idx, setIdx] = useState(0)
  const [dir, setDir] = useState(1)
  const [editing, setEditing] = useState(null)
  const [idea, setIdea] = useState('')
  const [sending, setSending] = useState(false)
  const [toast, setToast] = useState('')
  const barTop = isTestMode ? 44 : 0

  const items = useMemo(() => {
    const m = { ...BY_ID }
    st.ideas.forEach((x) => (m[x.id] = { title: x.text, custom: true }))
    return m
  }, [st.ideas])
  const factCount = STOPS.filter((s) => st.facts[s.id]).length

  const go = (d) => {
    const n = idx + d
    if (n < 0) return
    if (n >= STOPS.length) {
      setSt((o) => ({ ...o, finale: true }))
      setPhase('finale')
      confetti({ particleCount: 70, spread: 90, origin: { y: 0.35 }, colors: [C.coral, C.sun, C.teal, C.pink], zIndex: 200 })
      return
    }
    haptic(8)
    setDir(d)
    setIdx(n)
  }

  const addIdea = () => {
    const t = idea.trim()
    if (!t) return
    const id = 'i' + Date.now()
    setSt((o) => ({ ...o, ideas: [...o.ideas, { id, text: t }], order: [...o.order, id] }))
    setIdea('')
    haptic(12)
  }

  const send = async () => {
    setSending(true)
    const lines = st.order.map((id, i) => {
      const it = items[id]
      const n = st.notes[id]?.trim()
      return `${i + 1}. ${it?.title}${it?.custom ? ' (ihre Idee)' : ''}${n ? ` – „${n}“` : ''}`
    })
    const body = `Angelinas Miami-Tag:\n${lines.join('\n')}\n\nFun Facts entdeckt: ${factCount}/${STOPS.length}`
    try {
      await fetch(`${NTFY}?title=${encodeURIComponent('Miami-Tag: Ranking von Angelina')}&tags=palm_tree`, { method: 'POST', body })
      setSt((o) => ({ ...o, sent: true }))
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.6 }, colors: [C.coral, C.sun, C.teal, C.pink], zIndex: 200 })
      setToast('An Maxi geschickt!')
    } catch {
      setToast('Hat nicht geklappt – nochmal versuchen.')
    } finally {
      setSending(false)
      setTimeout(() => setToast(''), 2600)
    }
  }

  const close = () => navigate('/')
  const bg = { backgroundColor: C.sand, backgroundImage: `${NOISE}, ${FIBER}`, backgroundSize: '180px 180px, 260px 260px' }

  return (
    <div className="fixed inset-0 z-[70] overflow-hidden" style={{ ...bg, color: C.ink }}>
      <style>{CSS}</style>
      <FeltDefs />

      <button type="button" aria-label="Schließen" onClick={close} className="absolute right-3 z-[80] flex h-10 w-10 items-center justify-center rounded-full" style={{ top: barTop + 10, backgroundColor: 'rgba(255,250,240,.9)', boxShadow: '0 3px 0 rgba(59,47,42,.18)' }}>
        <X className="h-5 w-5" />
      </button>

      <AnimatePresence mode="wait">
        {/* ───── Start: Koffer ───── */}
        {phase === 'start' && (
          <motion.div key="start" exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col" style={{ top: barTop }}>
            <img src={M + 'intro-poster.jpg'} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(243,234,216,.15) 30%, rgba(243,234,216,.96) 78%)' }} />
            <div className="relative mt-auto flex flex-col items-center px-6 pb-[max(34px,env(safe-area-inset-bottom))] text-center">
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="mf-felt mf-stitch mf-h rounded-[14px] px-4 py-1.5 text-[13px] uppercase tracking-[0.2em] text-white" style={{ backgroundColor: C.teal }}>
                <span className="relative z-[1]">Unser Roadtrip · Tag 2</span>
              </motion.div>
              <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }} className="mf-h mt-3 text-[34px] leading-[1.05]">
                Der Koffer ist schon gepackt …
              </motion.h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mf-hand mt-1 text-[23px] leading-tight" style={{ color: '#6b584b' }}>
                Mach ihn auf und schau, was ich für uns geplant hab.
              </motion.p>
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.7, type: 'spring' }} className="mt-5">
                <FeltButton
                  onClick={() => {
                    startLoop()
                    haptic(20)
                    setPhase('intro')
                  }}
                >
                  Koffer öffnen
                </FeltButton>
              </motion.div>
              {st.finale && (
                <button type="button" onClick={() => (startLoop(), setPhase('finale'))} className="mf-h mt-4 text-[14px] underline" style={{ color: 'rgba(59,47,42,.6)' }}>
                  Direkt zu unserem Ranking
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* ───── Intro-Video ───── */}
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="absolute inset-x-0 bottom-0 bg-black" style={{ top: barTop }}>
            <video ref={introRef} src={M + 'intro.mp4'} poster={M + 'intro-poster.jpg'} autoPlay muted playsInline onEnded={() => setPhase('title')} className="h-full w-full object-cover" />
            <button type="button" onClick={() => setPhase('title')} className="mf-h absolute bottom-[max(26px,env(safe-area-inset-bottom))] right-5 rounded-full px-4 py-2 text-[14px]" style={{ backgroundColor: 'rgba(255,250,240,.88)' }}>
              Weiter
            </button>
          </motion.div>
        )}

        {/* ───── Tag 2 ───── */}
        {phase === 'title' && (
          <motion.div key="title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -30 }} className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: barTop }}>
            <div className="mf-felt absolute inset-x-0 top-0 h-[58%]" style={{ backgroundColor: C.sky }} />
            <div className="mf-felt absolute inset-x-0 bottom-0 h-[44%]" style={{ backgroundColor: '#ecd9b0', borderTopLeftRadius: '50% 40px', borderTopRightRadius: '50% 40px' }} />
            <svg className="absolute inset-x-0" style={{ top: '52%' }} viewBox="0 0 400 40" preserveAspectRatio="none" width="100%" height="40">
              <motion.path filter="url(#mfFuzz)" fill="#6fc2cf" d="M-100 20 Q-75 8 -50 20 T0 20 T50 20 T100 20 T150 20 T200 20 T250 20 T300 20 T350 20 T400 20 T450 20 T500 20 V40 H-100Z" animate={{ x: [0, 50, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />
            </svg>
            <Sun size={92} style={{ position: 'absolute', right: 26, top: 60 }} />
            <Cloud w={130} style={{ left: 10, top: 70 }} />
            <Cloud w={100} style={{ left: 150, top: 150 }} dur={30} delay={2} />
            <Palm h={190} style={{ left: -18, bottom: '30%' }} />
            <Palm h={150} flip style={{ right: -10, bottom: '31%' }} />
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-[max(30px,env(safe-area-inset-bottom))] text-center">
              <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: -4 }} transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.15 }} className="mf-felt mf-stitch relative rounded-[22px] px-7 pb-3 pt-2 text-white" style={{ backgroundColor: C.coral, boxShadow: '0 6px 0 rgba(59,47,42,.25)' }}>
                <div className="relative z-[1]">
                  <div className="mf-h text-[14px] uppercase tracking-[0.28em] opacity-90">Urlaubstag</div>
                  <div className="mf-h text-[72px] leading-[0.9]">2</div>
                </div>
              </motion.div>
              <motion.h1 initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="mf-h mt-4 text-[31px] leading-[1.05]">
                Heute machen wir Miami unsicher!
              </motion.h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mf-hand mt-1.5 text-[22px] leading-[1.1]" style={{ color: '#5b4a40' }}>
                Ich hab unseren ganzen Tag schon geplant. Wisch dich durch – und tipp auf die gelben Zettel.
              </motion.p>
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.05 }} className="mt-5">
                <FeltButton
                  color={C.teal}
                  onClick={() => {
                    haptic(15)
                    setDir(1)
                    setIdx(0)
                    setPhase('trip')
                  }}
                >
                  Route starten <ChevronRight className="h-5 w-5" />
                </FeltButton>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* ───── Stationen ───── */}
        {phase === 'trip' && (
          <motion.div key="trip" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: barTop }}>
            {/* Fortschritt als Naht */}
            <div className="relative mx-4 mr-16 mt-4 h-10 shrink-0">
              <div className="absolute inset-x-3 top-1/2 border-t-[3px] border-dashed" style={{ borderColor: 'rgba(59,47,42,.22)' }} />
              <div className="relative flex h-full items-center justify-between">
                {STOPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={s.title}
                    onClick={() => {
                      if (i === idx || (i > 0 && !st.arrived)) return
                      setDir(i > idx ? 1 : -1)
                      setIdx(i)
                    }}
                    className="mf-h relative flex h-7 w-7 items-center justify-center rounded-full text-[11px]"
                    style={{ backgroundColor: i === idx ? C.coral : i < idx ? C.teal : '#fffaf0', color: i <= idx ? '#fff' : 'rgba(59,47,42,.45)', boxShadow: '0 2px 0 rgba(59,47,42,.18)' }}
                  >
                    {i < idx ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    {i === idx && <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1, rotate: 360 }} transition={{ rotate: { duration: 8, repeat: Infinity, ease: 'linear' } }} className="absolute -inset-1 rounded-full border-2 border-dashed" style={{ borderColor: C.coral }} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mx-3.5 mt-2 min-h-0 flex-1">
              <AnimatePresence initial={false} custom={dir}>
                <StopCard key={STOPS[idx].id} stop={STOPS[idx]} st={st} setSt={setSt} dir={dir} onSwipe={go} active />
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
              <button type="button" aria-label="Zurück" onClick={() => go(-1)} disabled={idx === 0} className="flex h-12 w-12 items-center justify-center rounded-full disabled:opacity-30" style={{ backgroundColor: '#fffaf0', boxShadow: '0 3px 0 rgba(59,47,42,.15)' }}>
                <ChevronLeft className="h-6 w-6" />
              </button>
              <div className="mf-hand text-center text-[19px] leading-none" style={{ color: 'rgba(59,47,42,.55)' }}>
                {idx === 0 && !st.arrived ? 'erst losfahren …' : 'wischen oder tippen'}
              </div>
              <FeltButton color={C.coral} className="shrink-0 whitespace-nowrap !px-5 !py-3 !text-[15px]" onClick={() => go(1)} disabled={idx === 0 && !st.arrived}>
                {idx === STOPS.length - 1 ? 'Zum Fazit' : 'Weiter'} <ChevronRight className="h-5 w-5" />
              </FeltButton>
            </div>
          </motion.div>
        )}

        {/* ───── Ranking & Ideen ───── */}
        {phase === 'finale' && (
          <motion.div key="finale" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-0 overflow-y-auto overscroll-contain" style={{ top: barTop }}>
            <div className="mx-auto max-w-md px-4 pb-[max(30px,env(safe-area-inset-bottom))] pt-5">
              <div className="flex items-center gap-2 pr-12">
                <FeltHeart size={26} />
                <span className="mf-h text-[13px] uppercase tracking-[0.2em]" style={{ color: C.coral }}>
                  Unser Miami-Tag
                </span>
              </div>
              <h1 className="mf-h mt-1.5 text-[28px] leading-[1.05]">Worauf freust du dich am meisten?</h1>
              <p className="mf-hand mt-1 text-[20px] leading-tight" style={{ color: '#6b584b' }}>
                Sortier unsere Stationen nach oben und unten, schreib dazu, was du willst – und pack deine eigenen Ideen mit rein.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] font-bold" style={{ fontFamily: 'Nunito', color: 'rgba(59,47,42,.55)' }}>
                <span className="rounded-full px-2.5 py-1" style={{ backgroundColor: '#fbe6a8' }}>
                  {factCount}/{STOPS.length} Fun Facts entdeckt
                </span>
                {factCount < STOPS.length && (
                  <button type="button" onClick={() => (setDir(-1), setIdx(0), setPhase('trip'))} className="underline">
                    nochmal durchwischen
                  </button>
                )}
              </div>

              <div className="mf-h mb-1.5 mt-4 px-1 text-[11px] uppercase tracking-[0.18em]" style={{ color: C.coral }}>
                Freu mich am meisten
              </div>
              <Reorder.Group axis="y" values={st.order} onReorder={(o) => setSt((x) => ({ ...x, order: o, sent: false }))} className="space-y-2">
                {st.order.map((id, i) =>
                  items[id] ? (
                    <RankRow
                      key={id}
                      id={id}
                      i={i}
                      item={items[id]}
                      note={st.notes[id]}
                      editing={editing === id}
                      setEditing={setEditing}
                      onNote={(v) => setSt((o) => ({ ...o, notes: { ...o.notes, [id]: v }, sent: false }))}
                      onRemove={() => {
                        setEditing(null)
                        setSt((o) => ({ ...o, ideas: o.ideas.filter((x) => x.id !== id), order: o.order.filter((x) => x !== id), sent: false }))
                      }}
                    />
                  ) : null,
                )}
              </Reorder.Group>
              <div className="mf-h mt-1.5 px-1 text-[11px] uppercase tracking-[0.18em]" style={{ color: 'rgba(59,47,42,.35)' }}>
                Auch schön
              </div>

              {/* eigene Idee */}
              <div className="mf-felt mf-stitch-d mt-5 rounded-[20px] p-3.5" style={{ backgroundColor: '#e3f1ee' }}>
                <div className="relative z-[1]">
                  <div className="mf-h text-[15px]">Was fehlt noch in Miami?</div>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={idea}
                      onChange={(e) => setIdea(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addIdea()}
                      maxLength={60}
                      placeholder="z. B. Bootstour, Eis essen …"
                      className="min-w-0 flex-1 rounded-[14px] border-2 border-dashed bg-white/80 px-3 py-2.5 text-[15px] font-semibold outline-none"
                      style={{ borderColor: 'rgba(95,179,173,.6)', fontFamily: 'Nunito', color: C.ink }}
                    />
                    <button type="button" aria-label="Idee hinzufügen" onClick={addIdea} className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: C.teal, boxShadow: '0 3px 0 rgba(59,47,42,.2)' }}>
                      <Plus className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col items-center">
                <FeltButton onClick={send} disabled={sending} className="w-full">
                  {st.sent ? (
                    <>
                      <Check className="h-5 w-5" /> Bei Maxi angekommen
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" /> {sending ? 'Wird geschickt …' : 'An Maxi schicken'}
                    </>
                  )}
                </FeltButton>
                {st.sent && (
                  <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mf-hand mt-3 text-center text-[22px] leading-tight" style={{ color: '#5b4a40' }}>
                    Ich freu mich so auf diesen Tag mit dir. Du kannst jederzeit noch was ändern und nochmal schicken.
                  </motion.p>
                )}
                <button type="button" onClick={close} className="mf-h mt-4 text-[14px] underline" style={{ color: 'rgba(59,47,42,.55)' }}>
                  Zurück zum Kalender
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} className="mf-h fixed inset-x-0 top-20 z-[90] mx-auto w-fit rounded-full px-5 py-2.5 text-[15px] text-white" style={{ backgroundColor: C.ink }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
