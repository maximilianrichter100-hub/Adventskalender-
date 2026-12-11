import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Camera, Upload, RotateCcw, Check, Eye, EyeOff, Download, Send, History, X, Pencil, Sticker as StickerIcon, Trash2, ChevronLeft, Images } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { unlockAudio } from './sfx'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Türchen: Long-Distance Photobooth – 4 Posen nach Vorlage, jeder Versuch wird archiviert,
 * Streifen mit Filtern, Stickern & Zeichnung, Export als PNG, Benachrichtigung per ntfy.
 */

const LOOP = './media/music/photobooth-loop.mp3'
const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'
const KEY = isTestMode ? 'photobooth-test-v2' : 'photobooth-v2'
const store = () => (isTestMode ? sessionStorage : localStorage)
const SIZE = 720 // gespeicherte Fotogröße (quadratisch)

// Jede Pose = zwei Hälften: links Maxis Foto (vorab fertig), rechts ihres. Zusammen ein Bild.
const POSES = [
  { title: 'Herz', hint: 'Forme mit deiner Hand die rechte Herzhälfte – ganz am linken Bildrand.', maxi: './media/photobooth/maxi1.jpg' },
  { title: 'Faust-Check', hint: 'Streck deine Faust zum linken Bildrand – dort wartet schon eine andere.', maxi: './media/photobooth/maxi2.jpg' },
  { title: 'Händchen halten', hint: 'Greif mit offener Hand zum linken Bildrand.', maxi: './media/photobooth/maxi3.jpg' },
  { title: 'Kuss', hint: 'Lehn dich nach links und spitz die Lippen zum Bildrand.', maxi: './media/photobooth/maxi4.jpg' },
]

// ───────────── Pose-Illustrationen (Ghost-Overlay) ─────────────
function PoseArt({ i, stroke = '#fff', opacity = 1, dashed = true }) {
  const s = { fill: 'none', stroke, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: dashed ? '4 3' : undefined }
  const hx = i === 3 ? 46 : 64
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" style={{ opacity }} aria-hidden="true">
      {/* Kopf & Schultern (rechts im Bild) */}
      <ellipse cx={hx} cy={i === 3 ? 42 : 38} rx="14" ry="17" {...s} />
      <path d={`M${hx - 32} 100 C${hx - 30} 76 ${hx - 16} 68 ${hx} 68 C${hx + 16} 68 ${hx + 30} 76 ${hx + 32} 100`} {...s} />
      {/* Markierung linker Bildrand */}
      <line x1="1.2" y1="6" x2="1.2" y2="94" stroke="#ff8fab" strokeWidth="1.6" strokeDasharray="2 3" />
      {i === 0 && (
        <>
          <path d="M1.5 30 C1.5 20 16 16 20 28 C23 38 12 50 1.5 60" {...s} strokeWidth="3" />
          <path d="M20 36 L40 78" {...s} />
        </>
      )}
      {i === 1 && (
        <>
          <rect x="3" y="44" width="16" height="14" rx="5" {...s} strokeWidth="3" />
          <path d="M8 44 v3 M12 44 v3 M16 44 v3" {...s} />
          <path d="M19 52 L42 78" {...s} />
        </>
      )}
      {i === 2 && (
        <>
          <path d="M18 62 C12 62 4 60 2 57 M18 58 C12 56 4 54 2 51 M18 54 C12 52 6 49 4 46 M18 64 C12 66 8 68 6 70" {...s} strokeWidth="2.6" />
          <path d="M18 54 C22 54 24 62 20 66 L18 64" {...s} />
          <path d="M22 62 L42 80" {...s} />
        </>
      )}
      {i === 3 && (
        <>
          <path d="M28 46 C30 42 34 43 34 46 C34 49 30 50 28 46 Z" {...s} strokeWidth="2.6" />
          <path d="M6 36 c0 -3 4 -4 5 -1 c1 -3 5 -2 5 1 c0 3 -5 6 -5 6 c0 0 -5 -3 -5 -6z" {...s} />
          <path d="M8 56 c0 -2 3 -3 4 -1 c1 -2 4 -1 4 1 c0 2 -4 4 -4 4 c0 0 -4 -2 -4 -4z" {...s} />
        </>
      )}
    </svg>
  )
}

// ───────────── Sticker (SVG, auch für Export) ─────────────
const STICKERS = {
  heart: '<path d="M50 88 C10 60 4 38 16 24 C28 10 46 16 50 30 C54 16 72 10 84 24 C96 38 90 60 50 88Z" fill="#ff3b6b" stroke="#fff" stroke-width="6"/>',
  star: '<path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="#ffd23f" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>',
  sparkle: '<path d="M50 4 Q56 44 96 50 Q56 56 50 96 Q44 56 4 50 Q44 44 50 4Z" fill="#fff4b8" stroke="#f2b705" stroke-width="4"/>',
  plane: '<g stroke="#fff" stroke-width="5" stroke-linejoin="round"><path d="M8 54 L92 20 L74 84 L52 62 L40 80 L38 58Z" fill="#4c7dff"/><path d="M38 58 L92 20 L52 62" fill="#8fb0ff"/></g>',
  palm: '<g stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M50 96 C48 70 50 50 56 34" fill="none" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/><path d="M56 34 C40 20 20 24 10 36 C28 30 42 32 56 34 C46 16 52 6 64 4 C60 16 60 24 56 34 C70 20 86 22 94 34 C80 30 68 30 56 34Z" fill="#2fbf71"/></g>',
  snow: '<g stroke="#9fd8ff" stroke-width="7" stroke-linecap="round"><path d="M50 8V92M14 29L86 71M86 29L14 71"/><path d="M40 16L50 26L60 16M40 84L50 74L60 84" fill="none"/></g>',
  xoxo: '<rect x="4" y="26" width="92" height="48" rx="24" fill="#ff7aa8" stroke="#fff" stroke-width="5"/><text x="50" y="60" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#fff">XOXO</text>',
  miss: '<path d="M10 20 H90 A8 8 0 0 1 98 28 V62 A8 8 0 0 1 90 70 H40 L24 86 L26 70 H10 A8 8 0 0 1 2 62 V28 A8 8 0 0 1 10 20Z" fill="#fff" stroke="#2c4aa8" stroke-width="4"/><text x="50" y="53" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="21" fill="#2c4aa8">miss you</text>',
}
const stickerSvg = (k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${STICKERS[k]}</svg>`
const stickerUrl = (k) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSvg(k))}`

const FILTERS = [
  { id: 'orig', label: 'Original', css: 'none' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.12)' },
  { id: 'retro', label: 'Retro', css: 'sepia(0.55) saturate(1.25) contrast(1.05)' },
  { id: 'film', label: 'Film', css: 'sepia(0.18) saturate(0.85) contrast(0.9) brightness(1.06)' },
  { id: 'cool', label: 'Cool', css: 'saturate(0.85) hue-rotate(14deg) brightness(1.04)' },
]
const FRAMES = ['#fffdf6', '#1d1b2e', '#ff8fab', '#4366c6', '#e8b04b']

// Pixel-Filter für den Export (Safari kann ctx.filter nicht zuverlässig)
function applyFilter(ctx, x, y, w, h, id) {
  if (id === 'orig') return
  const img = ctx.getImageData(x, y, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]
    let g = d[i + 1]
    let b = d[i + 2]
    const l = 0.299 * r + 0.587 * g + 0.114 * b
    if (id === 'bw') {
      const c = (l - 128) * 1.12 + 128
      r = g = b = c
    } else if (id === 'retro') {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b
      const sg = 0.349 * r + 0.686 * g + 0.168 * b
      const sb = 0.272 * r + 0.534 * g + 0.131 * b
      r = r * 0.45 + sr * 0.55
      g = g * 0.45 + sg * 0.55
      b = b * 0.45 + sb * 0.55
    } else if (id === 'film') {
      r = 22 + r * 0.86 + 6
      g = 18 + g * 0.86
      b = 14 + b * 0.82
      const n = (Math.random() - 0.5) * 18
      r += n
      g += n
      b += n
    } else if (id === 'cool') {
      r = r * 0.9
      g = g * 0.98 + 4
      b = b * 1.08 + 12
    }
    d[i] = r
    d[i + 1] = g
    d[i + 2] = b
  }
  ctx.putImageData(img, x, y)
}

const loadImg = (src) =>
  new Promise((res, rej) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = rej
    im.src = src
  })

// Streifen-Geometrie (Export-Pixel)
const PAD = 26
const PH = 380
const SW = PAD * 2 + PH * 2
const GAP = 18
const FOOT = 120
const SH = PAD + 4 * PH + 3 * GAP + FOOT

const dateStr = () => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })

async function renderStrip({ photos, filter, frame, stickers, drawing }) {
  const c = document.createElement('canvas')
  c.width = SW
  c.height = SH
  const g = c.getContext('2d')
  g.fillStyle = frame
  g.fillRect(0, 0, SW, SH)
  const dark = frame === '#1d1b2e' || frame === '#4366c6'
  const drawPhoto = async (src, adj, x, y) => {
    g.fillStyle = '#ddd'
    g.fillRect(x, y, PH, PH)
    if (!src) return
    const im = await loadImg(src)
    const z = adj?.z || 1
    const sc = (PH / Math.min(im.width, im.height)) * z
    const w = im.width * sc
    const h = im.height * sc
    g.save()
    g.beginPath()
    g.rect(x, y, PH, PH)
    g.clip()
    g.drawImage(im, x + (PH - w) / 2 + (adj?.x || 0) * PH, y + (PH - h) / 2 + (adj?.y || 0) * PH, w, h)
    g.restore()
  }
  for (let i = 0; i < 4; i++) {
    const y = PAD + i * (PH + GAP)
    await drawPhoto(POSES[i].maxi, null, PAD, y)
    await drawPhoto(photos[i]?.img, photos[i]?.adj, PAD + PH, y)
    applyFilter(g, PAD, y, PH * 2, PH, filter)
    g.font = '700 20px system-ui, sans-serif'
    const label = `${i + 1} · ${POSES[i].title}`
    const tw = g.measureText(label).width
    g.fillStyle = 'rgba(0,0,0,0.45)'
    g.beginPath()
    g.roundRect ? g.roundRect(PAD + 14, y + PH - 46, tw + 24, 32, 16) : g.rect(PAD + 14, y + PH - 46, tw + 24, 32)
    g.fill()
    g.fillStyle = '#fff'
    g.fillText(label, PAD + 26, y + PH - 23)
  }
  // Fußzeile
  const fy = SH - FOOT
  g.fillStyle = dark ? '#ffffff' : '#1d1b2e'
  g.textAlign = 'center'
  g.font = '800 30px Georgia, serif'
  g.fillText('LONG-DISTANCE PHOTOBOOTH', SW / 2, fy + 52)
  g.font = '600 22px system-ui, sans-serif'
  g.fillStyle = dark ? 'rgba(255,255,255,0.7)' : 'rgba(29,27,46,0.6)'
  g.fillText(dateStr(), SW / 2, fy + 88)
  g.textAlign = 'left'
  // Zeichnung
  if (drawing) {
    const im = await loadImg(drawing)
    g.drawImage(im, 0, 0, SW, SH)
  }
  // Sticker
  for (const st of stickers) {
    const im = await loadImg(stickerUrl(st.k))
    const sz = st.s * SW
    g.save()
    g.translate(st.x * SW, st.y * SH)
    g.rotate((st.r * Math.PI) / 180)
    g.drawImage(im, -sz / 2, -sz / 2, sz, sz)
    g.restore()
  }
  return c
}

async function saveBlob(blob, name) {
  const file = new File([blob], name, { type: blob.type })
  if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return true
    } catch (e) {
      if (e?.name === 'AbortError') return false
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return true
}
const dataUrlToBlob = (u) => fetch(u).then((r) => r.blob())

// ───────────── kleine Sounds ─────────────
let actx = null
function beep(f = 880, d = 0.12, gain = 0.15) {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  if (!actx) actx = new AC()
  if (actx.state === 'suspended') actx.resume()
  const t = actx.currentTime
  const o = actx.createOscillator()
  const g = actx.createGain()
  o.frequency.value = f
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + d)
  o.connect(g).connect(actx.destination)
  o.start(t)
  o.stop(t + d + 0.02)
}
function shutter() {
  if (!actx) return
  const t = actx.currentTime
  for (const [at, f] of [
    [0, 3000],
    [0.07, 1800],
  ]) {
    const len = Math.floor(actx.sampleRate * 0.05)
    const b = actx.createBuffer(1, len, actx.sampleRate)
    const d = b.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const s = actx.createBufferSource()
    s.buffer = b
    const fl = actx.createBiquadFilter()
    fl.type = 'bandpass'
    fl.frequency.value = f
    const g = actx.createGain()
    g.gain.value = 0.5
    s.connect(fl).connect(g).connect(actx.destination)
    s.start(t + at)
  }
}

// ───────────── Speicher ─────────────
function loadState() {
  try {
    const s = JSON.parse(store().getItem(KEY) || 'null')
    if (s && Array.isArray(s.trys)) return s
  } catch {
    /* leer */
  }
  return { trys: [], active: {}, frame: FRAMES[0], filter: 'orig', stickers: [], drawing: null }
}
function persist(state) {
  let s = state
  for (let k = 0; k < 40; k++) {
    try {
      store().setItem(KEY, JSON.stringify(s))
      return s
    } catch {
      // Speicher voll → ältesten nicht-aktiven Try entfernen
      const activeIds = new Set(Object.values(s.active))
      const idx = s.trys.findIndex((t) => !activeIds.has(t.id))
      if (idx < 0) return s
      s = { ...s, trys: s.trys.filter((_, i) => i !== idx) }
    }
  }
  return s
}

// ───────────── Kabine (Intro) ─────────────
function Booth({ onEnter }) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border-[2.4px] border-ink bg-[radial-gradient(ellipse_at_50%_20%,#3b2a7a,#1a1236_70%)] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
      <svg viewBox="0 0 400 460" className="block w-full" aria-hidden="true">
        <defs>
          <linearGradient id="pb-body" x1="0" x2="1">
            <stop offset="0" stopColor="#d8323f" />
            <stop offset="0.5" stopColor="#ff5464" />
            <stop offset="1" stopColor="#b3202c" />
          </linearGradient>
          <linearGradient id="pb-curtain" x1="0" x2="1">
            {Array.from({ length: 9 }).map((_, i) => (
              <stop key={i} offset={i / 8} stopColor={i % 2 ? '#4a2a8a' : '#6b46c1'} />
            ))}
          </linearGradient>
        </defs>
        <rect x="80" y="70" width="240" height="370" rx="14" fill="url(#pb-body)" stroke="#1a1236" strokeWidth="4" />
        <rect x="92" y="30" width="216" height="52" rx="10" fill="#1a1236" stroke="#ffd56a" strokeWidth="3" />
        <text x="200" y="65" textAnchor="middle" fontSize="27" fontWeight="900" fill="#ffd56a" fontFamily="Georgia, serif" letterSpacing="3">
          PHOTOBOOTH
        </text>
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.circle key={i} cx={102 + i * 17.8} cy="38" r="3" fill="#fff3b0" animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 0.9, repeat: Infinity, delay: (i % 3) * 0.3 }} />
        ))}
        <rect x="110" y="100" width="130" height="300" rx="6" fill="url(#pb-curtain)" stroke="#1a1236" strokeWidth="3" />
        <motion.path d="M110 100 Q150 250 120 400" stroke="#2a1660" strokeWidth="3" fill="none" animate={{ x: [0, 5, 0] }} transition={{ duration: 3, repeat: Infinity }} />
        <rect x="252" y="110" width="56" height="70" rx="6" fill="#1a1236" />
        <circle cx="280" cy="145" r="20" fill="#2c4aa8" stroke="#ffd56a" strokeWidth="3" />
        <circle cx="280" cy="145" r="9" fill="#0d0a1f" />
        <circle cx="285" cy="140" r="3" fill="#fff" opacity="0.7" />
        <rect x="256" y="300" width="48" height="10" rx="3" fill="#1a1236" />
        <motion.g animate={{ y: [0, 8, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>
          <rect x="262" y="306" width="36" height="74" rx="2" fill="#fffdf6" stroke="#1a1236" strokeWidth="2" />
          {[0, 1, 2].map((k) => (
            <rect key={k} x="266" y={312 + k * 22} width="28" height="18" fill={['#ff8fab', '#8fd3ff', '#ffd56a'][k]} />
          ))}
        </motion.g>
        <text x="280" y="232" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" fontFamily="system-ui">4 POSEN</text>
        <text x="280" y="250" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffd56a" fontFamily="system-ui">1 STREIFEN</text>
      </svg>
      <div className="absolute inset-x-0 bottom-5 flex flex-col items-center px-6 text-center">
        <motion.button type="button" onClick={onEnter} whileTap={{ scale: 0.95 }} animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.4, repeat: Infinity }} className="btn-accent !text-[22px]">
          Kabine betreten
        </motion.button>
      </div>
    </div>
  )
}

// ───────────── Foto mit Zuschnitt (Vorschau) ─────────────
function Photo({ t, filter = 'orig', className = '' }) {
  if (!t) return null
  const z = t.adj?.z || 1
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={t.img}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transform: `translate(${(t.adj?.x || 0) * 100}%, ${(t.adj?.y || 0) * 100}%) scale(${z})`, filter: FILTERS.find((f) => f.id === filter)?.css }}
      />
    </div>
  )
}

function Pair({ i, t, filter = 'orig', className = '' }) {
  const css = FILTERS.find((f) => f.id === filter)?.css
  return (
    <div className={`grid grid-cols-2 ${className}`}>
      <div className="relative overflow-hidden bg-[#ddd]">
        <img src={POSES[i].maxi} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ filter: css }} />
      </div>
      {t ? <Photo t={t} filter={filter} className="h-full w-full bg-[#ddd]" /> : <div className="bg-[#ddd]" />}
    </div>
  )
}

// ───────────── Haupt-Komponente ─────────────
export default function LongDistancePhotoboothDoor({ door }) {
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
    music.play()
    music.pauseForMedia()
    if (!loopRef.current) {
      const a = new Audio(LOOP)
      a.loop = true
      loopRef.current = a
    }
    loopRef.current.play().catch(() => {})
  }
  const [st, setSt] = useState(loadState)
  const [phase, setPhase] = useState(() => (Object.keys(loadState().active).length === 4 ? 'strip' : 'booth')) // booth | shoot | strip
  const [slot, setSlot] = useState(() => {
    const a = loadState().active
    const f = [0, 1, 2, 3].find((i) => !a[i])
    return f === undefined ? 0 : f
  })
  const [mode, setMode] = useState('normal') // normal | revise
  const [review, setReview] = useState(null) // try-id in Prüfung
  const [reveal, setReveal] = useState(null) // Slot, dessen gemeinsames Bild gezeigt wird
  const [cam, setCam] = useState('off') // off | on | error
  const [ghost, setGhost] = useState(true)
  const [count, setCount] = useState(0)
  const [flash, setFlash] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [tool, setTool] = useState('none') // none | sticker | draw
  const [penColor, setPenColor] = useState('#ff3b6b')
  const [selSticker, setSelSticker] = useState(null)
  const [toast, setToast] = useState('')
  const [sending, setSending] = useState(false)
  const [withTrys, setWithTrys] = useState(true)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const fileRef = useRef(null)
  const drawRef = useRef(null)
  const stripRef = useRef(null)

  const update = useCallback((fn) => {
    setSt((old) => persist(fn(old)))
  }, [])

  const showToast = (m) => {
    setToast(m)
    setTimeout(() => setToast(''), 3200)
  }

  const tryById = (id) => st.trys.find((t) => t.id === id)
  const activeOf = (i) => tryById(st.active[i])
  const doneCount = [0, 1, 2, 3].filter((i) => st.active[i]).length

  // Kamera
  const startCam = async () => {
    unlockAudio()
    beep(660, 0.05, 0.05)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCam('error')
      return
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
      streamRef.current = s
      setCam('on')
    } catch {
      setCam('error')
    }
  }
  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCam('off')
  }
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), [])
  useEffect(() => {
    if (cam === 'on' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play().catch(() => {})
    }
  }, [cam, phase, review, reveal])

  const addTry = (img) => {
    const id = `t${Date.now()}`
    const t = { id, slot, ts: Date.now(), img, adj: { z: 1, x: 0, y: 0 } }
    update((o) => ({ ...o, trys: [...o.trys, t], active: { ...o.active, [slot]: id } }))
    setReview(id)
  }

  const capture = () => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return
    const c = document.createElement('canvas')
    c.width = SIZE
    c.height = SIZE
    const g = c.getContext('2d')
    const m = Math.min(v.videoWidth, v.videoHeight)
    g.translate(SIZE, 0)
    g.scale(-1, 1) // gespiegelt wie in der Vorschau
    g.drawImage(v, (v.videoWidth - m) / 2, (v.videoHeight - m) / 2, m, m, 0, 0, SIZE, SIZE)
    addTry(c.toDataURL('image/jpeg', 0.82))
    shutter()
    setFlash(true)
    setTimeout(() => setFlash(false), 180)
    navigator.vibrate?.(40)
  }

  const shoot = () => {
    if (count) return
    unlockAudio()
    let n = 3
    setCount(n)
    beep(880)
    const id = setInterval(() => {
      n -= 1
      if (n > 0) {
        setCount(n)
        beep(880)
      } else {
        clearInterval(id)
        setCount(0)
        beep(1320, 0.18)
        capture()
      }
    }, 800)
  }

  const onFile = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const url = URL.createObjectURL(f)
    try {
      const im = await loadImg(url)
      const c = document.createElement('canvas')
      c.width = SIZE
      c.height = SIZE
      const m = Math.min(im.width, im.height)
      c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, SIZE, SIZE)
      addTry(c.toDataURL('image/jpeg', 0.82))
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  const accept = () => {
    setReview(null)
    setReveal(slot)
    beep(784, 0.1, 0.1)
    setTimeout(() => beep(1175, 0.18, 0.1), 120)
    setTimeout(() => {
      confetti({ particleCount: 90, spread: 90, origin: { y: 0.45 }, colors: ['#ff3b6b', '#ff8fab', '#ffd56a', '#ffffff'], zIndex: 9999 })
      navigator.vibrate?.([40, 30, 80])
    }, 900)
  }

  const nextAfterReveal = () => {
    setReveal(null)
    const a = st.active
    const next = [0, 1, 2, 3].find((i) => i > slot && !a[i]) ?? [0, 1, 2, 3].find((i) => !a[i])
    if (next === undefined) finishShoot()
    else if (mode === 'normal') setSlot(next)
  }

  const finishShoot = () => {
    stopCam()
    setPhase('strip')
    setTimeout(() => {
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.4 }, colors: ['#ff8fab', '#ffd56a', '#8fd3ff', '#ffffff'], zIndex: 9999 })
    }, 1400)
  }

  const goSlot = (i) => {
    setSlot(i)
    setReveal(null)
    const m = phase === 'strip' ? 'revise' : mode
    if (phase === 'strip') setMode('revise')
    setReview(st.active[i] && m === 'revise' ? st.active[i] : null)
    if (phase !== 'shoot') {
      setPhase('shoot')
      if (cam !== 'on') startCam()
    }
  }

  // Zuschnitt per Ziehen
  const panRef = useRef(null)
  const onPanDown = (e) => {
    const t = tryById(review)
    if (!t) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    panRef.current = { x: e.clientX, y: e.clientY, w: e.currentTarget.clientWidth, a: { ...t.adj } }
  }
  const onPanMove = (e) => {
    const p = panRef.current
    if (!p) return
    const dx = (e.clientX - p.x) / p.w
    const dy = (e.clientY - p.y) / p.w
    setAdj({ x: p.a.x + dx, y: p.a.y + dy })
  }
  const setAdj = (patch) => {
    update((o) => ({ ...o, trys: o.trys.map((t) => (t.id === review ? { ...t, adj: clampAdj({ ...t.adj, ...patch }) } : t)) }))
  }
  const clampAdj = (a) => {
    const lim = (a.z - 1) / 2
    return { z: a.z, x: Math.max(-lim, Math.min(lim, a.x)), y: Math.max(-lim, Math.min(lim, a.y)) }
  }

  // Zeichnen
  const drawing = useRef(null)
  useEffect(() => {
    if (phase !== 'strip' || !drawRef.current) return
    const c = drawRef.current
    const g = c.getContext('2d')
    g.clearRect(0, 0, c.width, c.height)
    if (st.drawing) loadImg(st.drawing).then((im) => g.drawImage(im, 0, 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])
  const drawPos = (e) => {
    const r = drawRef.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * SW, ((e.clientY - r.top) / r.height) * SH]
  }
  const onDrawDown = (e) => {
    if (tool !== 'draw') return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const g = drawRef.current.getContext('2d')
    g.strokeStyle = penColor
    g.lineWidth = 9
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const [x, y] = drawPos(e)
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + 0.1, y)
    g.stroke()
    drawing.current = true
  }
  const onDrawMove = (e) => {
    if (!drawing.current) return
    const g = drawRef.current.getContext('2d')
    const [x, y] = drawPos(e)
    g.lineTo(x, y)
    g.stroke()
  }
  const onDrawUp = () => {
    if (!drawing.current) return
    drawing.current = false
    const url = drawRef.current.toDataURL('image/png')
    update((o) => ({ ...o, drawing: url }))
  }
  const clearDrawing = () => {
    drawRef.current?.getContext('2d').clearRect(0, 0, SW, SH)
    update((o) => ({ ...o, drawing: null }))
  }

  // Sticker
  const addSticker = (k) => {
    beep(1046, 0.06, 0.08)
    const s = { id: `s${Date.now()}`, k, x: 0.25 + Math.random() * 0.5, y: 0.1 + Math.random() * 0.75, s: 0.22, r: Math.round((Math.random() - 0.5) * 30) }
    update((o) => ({ ...o, stickers: [...o.stickers, s] }))
    setSelSticker(s.id)
  }
  const stDrag = useRef(null)
  const onStDown = (e, s) => {
    e.stopPropagation()
    setSelSticker(s.id)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const r = stripRef.current.getBoundingClientRect()
    stDrag.current = { id: s.id, x: e.clientX, y: e.clientY, sx: s.x, sy: s.y, w: r.width, h: r.height }
  }
  const onStMove = (e) => {
    const d = stDrag.current
    if (!d) return
    const nx = Math.max(0, Math.min(1, d.sx + (e.clientX - d.x) / d.w))
    const ny = Math.max(0, Math.min(1, d.sy + (e.clientY - d.y) / d.h))
    update((o) => ({ ...o, stickers: o.stickers.map((s) => (s.id === d.id ? { ...s, x: nx, y: ny } : s)) }))
  }
  const onStUp = () => (stDrag.current = null)
  const removeSticker = (id) => update((o) => ({ ...o, stickers: o.stickers.filter((s) => s.id !== id) }))

  // Export
  const stripPhotos = () => [0, 1, 2, 3].map((i) => activeOf(i))
  const exportStrip = async () => {
    beep(990, 0.08, 0.08)
    const c = await renderStrip({ photos: stripPhotos(), filter: st.filter, frame: st.frame, stickers: st.stickers, drawing: st.drawing })
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'))
    const ok = await saveBlob(blob, `Photobooth-${dateStr()}.png`)
    if (ok) {
      confetti({ particleCount: 140, spread: 110, origin: { y: 0.5 }, colors: ['#ff8fab', '#ffd56a', '#8fd3ff', '#ffffff'], zIndex: 9999 })
      showToast('Streifen gespeichert.')
    }
  }

  const notify = async () => {
    if (sending) return
    setSending(true)
    try {
      const c = await renderStrip({ photos: stripPhotos(), filter: st.filter, frame: st.frame, stickers: st.stickers, drawing: st.drawing })
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88))
      const q = (p) => Object.entries(p).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
      await fetch(`${NTFY}?${q({ title: 'Neuer Photobooth-Streifen', message: `Angelina hat einen Streifen gemacht (${st.trys.length} Trys insgesamt).`, filename: 'streifen.jpg', tags: 'camera' })}`, { method: 'PUT', body: blob })
      if (withTrys) {
        const trys = st.trys.slice(-30)
        for (let k = 0; k < trys.length; k++) {
          const t = trys[k]
          const b = await dataUrlToBlob(t.img)
          const isActive = st.active[t.slot] === t.id
          await fetch(`${NTFY}?${q({ title: `Try ${k + 1}/${trys.length} · Shot ${t.slot + 1}`, message: `${POSES[t.slot].title} · ${isActive ? 'Aktiv' : 'Outtake'} · ${new Date(t.ts).toLocaleTimeString('de-DE')}`, filename: `try-${t.slot + 1}-${k + 1}.jpg` })}`, { method: 'PUT', body: b })
        }
      }
      showToast('Maxi weiß Bescheid!')
      confetti({ particleCount: 80, spread: 80, origin: { y: 0.7 }, zIndex: 9999 })
    } catch {
      showToast('Senden hat nicht geklappt – bitte später nochmal.')
    } finally {
      setSending(false)
    }
  }

  const exportJson = async () => {
    const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), poses: POSES.map((p) => p.title), ...st }, null, 1)], { type: 'application/json' })
    await saveBlob(blob, 'photobooth-trys.json')
  }

  // ───────────── Ansichten ─────────────
  const reviewTry = review ? tryById(review) : null

  const slotBar = (
    <div className="grid grid-cols-4 gap-2">
      {POSES.map((p, i) => {
        const t = activeOf(i)
        const n = st.trys.filter((x) => x.slot === i).length
        const cur = phase === 'shoot' && i === slot
        return (
          <button key={i} type="button" onClick={() => goSlot(i)} className={`relative aspect-square overflow-hidden rounded-[12px] border-2 ${cur ? 'border-[#ff3b6b] ring-2 ring-[#ff3b6b]/40' : 'border-ink'} bg-white`}>
            {t ? <Photo t={t} className="h-full w-full" /> : <div className="flex h-full items-center justify-center text-[18px] font-extrabold text-ink/30">{i + 1}</div>}
            {n > 1 && <span className="absolute right-1 top-1 rounded-full bg-ink px-1.5 text-[10px] font-extrabold text-white">{n}</span>}
          </button>
        )
      })}
    </div>
  )

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[460px]" onClickCapture={() => !loopRef.current && startLoop()}>
        <div className="text-center">
          <div className="font-hand text-[40px] font-bold leading-none text-ink">Long-Distance Photobooth</div>
          <div className="mt-1 text-[14px] font-bold text-ink/70">Maxi hat seine Hälfte schon fotografiert – du machst die andere</div>
        </div>

        <div className="mt-3">
          {phase === 'booth' && (
            <Booth
              onEnter={() => {
                startLoop()
                setPhase('shoot')
                startCam()
              }}
            />
          )}

          {phase === 'shoot' && (
            <div>
              {/* Modus */}
              <div className="mb-3 grid grid-cols-2 rounded-full border-2 border-ink bg-white p-1 text-[13px] font-extrabold">
                {[
                  ['normal', 'Normal produzieren'],
                  ['revise', 'Revidieren'],
                ].map(([m, l]) => (
                  <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-full py-1.5 ${mode === m ? 'bg-ink text-white' : 'text-ink'}`}>
                    {l}
                  </button>
                ))}
              </div>
              {slotBar}
              {mode === 'revise' && <div className="mt-1.5 text-center text-[12px] font-bold text-ink/60">Tippe auf einen Shot, um ihn neu zu machen oder zuzuschneiden.</div>}

              {/* Pose-Ansage */}
              <div className="mt-3 flex items-stretch gap-3 rounded-[18px] border-2 border-ink bg-white p-3 shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                <div className="flex h-[74px] w-[120px] shrink-0 overflow-hidden rounded-[12px] bg-[#2a1d55]">
                  <div className="flex w-1/2 items-center justify-center border-r border-dashed border-[#ff8fab] bg-[#1a1236] text-[22px] font-black text-white/25">?</div>
                  <div className="w-1/2">
                    <PoseArt i={slot} stroke="#ffd56a" dashed={false} />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#ff3b6b]">
                    Shot {slot + 1} von 4 · deine Hälfte
                  </div>
                  <div className="font-hand text-[26px] font-bold leading-none text-ink">{POSES[slot].title}</div>
                  <div className="mt-1 text-[13px] font-semibold leading-snug text-ink/70">{POSES[slot].hint}</div>
                </div>
              </div>

              {reveal !== null ? (
                <div className="mt-3">
                  <div className="relative overflow-hidden rounded-[22px] border-[2.4px] border-ink bg-white p-2 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                    <div className="relative grid aspect-[2/1] grid-cols-2 overflow-hidden rounded-[14px]">
                      <motion.div className="relative overflow-hidden" initial={{ x: '-110%' }} animate={{ x: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 }}>
                        <img src={POSES[reveal].maxi} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      </motion.div>
                      <Photo t={activeOf(reveal)} className="h-full w-full" />
                      <motion.div className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,255,255,0.9),transparent)]" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ delay: 1, duration: 0.8 }} />
                    </div>
                  </div>
                  <motion.div className="mt-3 text-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
                    <div className="font-hand text-[34px] font-bold leading-none text-ink">Zusammen: {POSES[reveal].title}</div>
                    <div className="mt-1 text-[13px] font-bold text-ink/60">Links Maxi, rechts du</div>
                  </motion.div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => { setReveal(null); setReview(null) }} className="flex items-center justify-center gap-2 rounded-[16px] border-2 border-ink bg-white py-3 text-[15px] font-extrabold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                      <RotateCcw className="h-4 w-4" /> Nochmal
                    </button>
                    <button type="button" onClick={nextAfterReveal} className="btn-accent flex items-center justify-center gap-2 !text-[17px]">
                      {[0, 1, 2, 3].every((i) => st.active[i]) ? 'Zum Fotostreifen' : 'Nächste Pose'}
                    </button>
                  </div>
                </div>
              ) : (
              <>
              {/* Kamera / Prüfung */}
              <div className="relative mt-3 aspect-square overflow-hidden rounded-[22px] border-[2.4px] border-ink bg-[#120d24] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                {reviewTry ? (
                  <div className="absolute inset-0 touch-none" onPointerDown={onPanDown} onPointerMove={onPanMove} onPointerUp={() => (panRef.current = null)} onPointerCancel={() => (panRef.current = null)}>
                    <Photo t={reviewTry} className="h-full w-full" />
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                      {Array.from({ length: 9 }).map((_, k) => (
                        <div key={k} className="border border-white/15" />
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {cam === 'on' && <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" style={{ transform: 'scaleX(-1)' }} />}
                    {cam !== 'on' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white/80">
                        <Camera className="h-10 w-10" />
                        <div className="text-[14px] font-bold">{cam === 'error' ? 'Kein Kamerazugriff – lade einfach ein Foto hoch.' : 'Kamera ist aus.'}</div>
                        {cam !== 'error' && (
                          <button type="button" onClick={startCam} className="rounded-full bg-white px-4 py-2 text-[14px] font-extrabold text-ink">
                            Kamera starten
                          </button>
                        )}
                      </div>
                    )}
                    {ghost && (
                      <div className="pointer-events-none absolute inset-0">
                        <PoseArt i={slot} opacity={0.75} />
                      </div>
                    )}
                    <AnimatePresence>
                      {count > 0 && (
                        <motion.div key={count} className="pointer-events-none absolute inset-0 flex items-center justify-center font-hand text-[130px] font-bold text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.5)]" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                          {count}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
                {flash && <div className="pointer-events-none absolute inset-0 bg-white" />}
                {!reviewTry && (
                  <button type="button" onClick={() => setGhost((g) => !g)} className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/45 px-3 py-1.5 text-[12px] font-bold text-white">
                    {ghost ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />} Vorlage
                  </button>
                )}
              </div>

              {reviewTry ? (
                <div className="mt-3">
                  <div className="flex items-center gap-3 rounded-[14px] border-2 border-ink bg-white px-3 py-2">
                    <span className="text-[12px] font-extrabold text-ink/70">Zoom</span>
                    <input type="range" min="1" max="2.2" step="0.01" value={reviewTry.adj.z} onChange={(e) => setAdj({ z: parseFloat(e.target.value) })} className="w-full accent-[#ff3b6b]" />
                  </div>
                  <div className="mt-1 text-center text-[11px] font-bold text-ink/50">Zum Ausrichten das Bild verschieben</div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setReview(null)} className="flex items-center justify-center gap-2 rounded-[16px] border-2 border-ink bg-white py-3 text-[15px] font-extrabold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                      <RotateCcw className="h-4 w-4" /> Neuer Take
                    </button>
                    <button type="button" onClick={accept} className="btn-accent flex items-center justify-center gap-2 !text-[17px]">
                      <Check className="h-5 w-5" /> Passt – weiter
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex items-center justify-center gap-6">
                  <button type="button" onClick={() => fileRef.current?.click()} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-white text-ink" aria-label="Foto hochladen">
                    <Upload className="h-5 w-5" />
                  </button>
                  <motion.button type="button" onClick={shoot} disabled={cam !== 'on'} whileTap={{ scale: 0.9 }} className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-[5px] border-ink bg-[#ff3b6b] shadow-[0_0_0_5px_#fff] disabled:opacity-40" aria-label="Foto aufnehmen">
                    <Camera className="h-8 w-8 text-white" />
                  </motion.button>
                  <button type="button" onClick={() => setDrawer(true)} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-white text-ink" aria-label="Alle Trys">
                    <History className="h-5 w-5" />
                  </button>
                </div>
              )}
              </>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

              {doneCount === 4 && !reviewTry && reveal === null && (
                <button type="button" onClick={finishShoot} className="btn-accent mt-4 w-full">
                  Zum Fotostreifen
                </button>
              )}
            </div>
          )}

          {phase === 'strip' && (
            <div>
              {/* Automat mit Schlitz */}
              <div className="relative mx-auto w-[86%]">
                <div className="relative z-[1] h-[46px] rounded-t-[18px] border-[2.4px] border-ink bg-[linear-gradient(180deg,#ff5464,#c42634)]">
                  <div className="absolute bottom-2 left-1/2 h-[8px] w-[66%] -translate-x-1/2 rounded-full bg-[#1a1236]" />
                  <div className="absolute left-4 top-2 text-[10px] font-extrabold tracking-[0.2em] text-[#ffd56a]">PHOTOBOOTH</div>
                </div>
                <div className="relative overflow-hidden">
                  <motion.div ref={stripRef} initial={{ y: '-100%' }} animate={{ y: 0 }} transition={{ duration: 1.6, ease: [0.3, 0.6, 0.3, 1] }} className="relative mx-auto w-[78%] shadow-[0_10px_24px_rgba(0,0,0,0.25)]" style={{ aspectRatio: `${SW} / ${SH}`, background: st.frame }} onPointerMove={onStMove} onPointerUp={onStUp} onClick={() => setSelSticker(null)}>
                    {[0, 1, 2, 3].map((i) => {
                      const t = activeOf(i)
                      return (
                        <div key={i} className="absolute" style={{ left: `${(PAD / SW) * 100}%`, top: `${((PAD + i * (PH + GAP)) / SH) * 100}%`, width: `${((PH * 2) / SW) * 100}%`, height: `${(PH / SH) * 100}%` }}>
                          <button type="button" onClick={() => tool === 'none' && goSlot(i)} className="block h-full w-full">
                            <Pair i={i} t={t} filter={st.filter} className="h-full w-full" />
                          </button>
                          <div className="pointer-events-none absolute bottom-[6%] left-[3%] rounded-full bg-black/45 px-1.5 text-[7px] font-bold text-white">
                            {i + 1} · {POSES[i].title}
                          </div>
                        </div>
                      )
                    })}
                    <div className="absolute inset-x-0 text-center" style={{ top: `${((SH - FOOT + 22) / SH) * 100}%`, color: st.frame === '#1d1b2e' || st.frame === '#4366c6' ? '#fff' : '#1d1b2e' }}>
                      <div className="font-serif text-[9.5px] font-extrabold leading-none tracking-wide">LONG-DISTANCE PHOTOBOOTH</div>
                      <div className="mt-1 text-[8px] font-semibold opacity-70">{dateStr()}</div>
                    </div>
                    <canvas ref={drawRef} width={SW} height={SH} className={`absolute inset-0 h-full w-full ${tool === 'draw' ? 'touch-none' : 'pointer-events-none'}`} onPointerDown={onDrawDown} onPointerMove={onDrawMove} onPointerUp={onDrawUp} onPointerCancel={onDrawUp} />
                    {st.stickers.map((s) => (
                      <div
                        key={s.id}
                        className={`absolute touch-none ${tool === 'draw' ? 'pointer-events-none' : ''}`}
                        style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: `${s.s * 100}%`, transform: `translate(-50%,-50%) rotate(${s.r}deg)`, aspectRatio: '1' }}
                        onPointerDown={(e) => onStDown(e, s)}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <img src={stickerUrl(s.k)} alt="" draggable={false} className="h-full w-full" />
                        {selSticker === s.id && (
                          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => removeSticker(s.id)} className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-white" aria-label="Sticker entfernen">
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </motion.div>
                </div>
              </div>

              {/* Studio */}
              <div className="mt-5 space-y-3 rounded-[22px] border-[2.4px] border-ink bg-white/90 p-4 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                <div>
                  <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/60">Filter</div>
                  <div className="flex flex-wrap gap-1.5">
                    {FILTERS.map((f) => (
                      <button key={f.id} type="button" onClick={() => update((o) => ({ ...o, filter: f.id }))} className={`rounded-full border-2 border-ink px-3 py-1 text-[13px] font-extrabold ${st.filter === f.id ? 'bg-ink text-white' : 'bg-white text-ink'}`}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/60">Rahmen</div>
                  <div className="flex gap-2">
                    {FRAMES.map((c) => (
                      <button key={c} type="button" onClick={() => update((o) => ({ ...o, frame: c }))} className={`h-8 w-8 rounded-full border-2 ${st.frame === c ? 'border-[#ff3b6b] ring-2 ring-[#ff3b6b]/40' : 'border-ink'}`} style={{ background: c }} aria-label="Rahmenfarbe" />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setTool((t) => (t === 'sticker' ? 'none' : 'sticker'))} className={`flex items-center justify-center gap-2 rounded-[14px] border-2 border-ink py-2 text-[14px] font-extrabold ${tool === 'sticker' ? 'bg-ink text-white' : 'bg-white text-ink'}`}>
                    <StickerIcon className="h-4 w-4" /> Sticker
                  </button>
                  <button type="button" onClick={() => setTool((t) => (t === 'draw' ? 'none' : 'draw'))} className={`flex items-center justify-center gap-2 rounded-[14px] border-2 border-ink py-2 text-[14px] font-extrabold ${tool === 'draw' ? 'bg-ink text-white' : 'bg-white text-ink'}`}>
                    <Pencil className="h-4 w-4" /> Zeichnen
                  </button>
                </div>
                {tool === 'sticker' && (
                  <div className="grid grid-cols-4 gap-2">
                    {Object.keys(STICKERS).map((k) => (
                      <button key={k} type="button" onClick={() => addSticker(k)} className="aspect-square rounded-[12px] border-2 border-ink/20 bg-[#f6f2ff] p-1.5 active:scale-95">
                        <img src={stickerUrl(k)} alt="" className="h-full w-full" />
                      </button>
                    ))}
                    <div className="col-span-4 text-center text-[11px] font-bold text-ink/50">Antippen zum Hinzufügen · auf dem Streifen verschieben · X zum Entfernen</div>
                  </div>
                )}
                {tool === 'draw' && (
                  <div className="flex items-center gap-2">
                    {['#ff3b6b', '#ffd23f', '#2c4aa8', '#1d1b2e', '#ffffff'].map((c) => (
                      <button key={c} type="button" onClick={() => setPenColor(c)} className={`h-8 w-8 rounded-full border-2 ${penColor === c ? 'border-[#ff3b6b] ring-2 ring-[#ff3b6b]/40' : 'border-ink'}`} style={{ background: c }} aria-label="Stiftfarbe" />
                    ))}
                    <button type="button" onClick={clearDrawing} className="ml-auto flex items-center gap-1 rounded-full border-2 border-ink px-3 py-1 text-[12px] font-extrabold text-ink">
                      <Trash2 className="h-3.5 w-3.5" /> Löschen
                    </button>
                  </div>
                )}
              </div>

              <button type="button" onClick={exportStrip} className="btn-accent mt-4 flex w-full items-center justify-center gap-2 !text-[18px]">
                <Download className="h-5 w-5" /> Fertigen Streifen exportieren (PNG)
              </button>
              <div className="mt-3 rounded-[18px] border-2 border-ink bg-white p-3">
                <label className="flex items-center gap-2 text-[13px] font-bold text-ink">
                  <input type="checkbox" checked={withTrys} onChange={(e) => setWithTrys(e.target.checked)} className="h-4 w-4 accent-[#ff3b6b]" />
                  Auch alle {st.trys.length} Trys (Outtakes) mitschicken
                </label>
                <button type="button" onClick={notify} disabled={sending} className="mt-2 flex w-full items-center justify-center gap-2 rounded-[14px] border-2 border-ink bg-[#4366c6] py-2.5 text-[15px] font-extrabold text-white disabled:opacity-60">
                  <Send className="h-4 w-4" /> {sending ? 'Wird gesendet …' : 'Maxi Bescheid geben'}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => goSlot(0)} className="flex items-center justify-center gap-2 rounded-[14px] border-2 border-ink bg-white py-2.5 text-[14px] font-extrabold text-ink">
                  <ChevronLeft className="h-4 w-4" /> Shots bearbeiten
                </button>
                <button type="button" onClick={() => setDrawer(true)} className="flex items-center justify-center gap-2 rounded-[14px] border-2 border-ink bg-white py-2.5 text-[14px] font-extrabold text-ink">
                  <Images className="h-4 w-4" /> Alle Trys & Verlauf
                </button>
              </div>
            </div>
          )}
        </div>

        {isTestMode && (
          <button
            type="button"
            onClick={() => {
              store().removeItem(KEY)
              setSt(loadState())
              setSlot(0)
              setReview(null)
              stopCam()
              setPhase('booth')
            }}
            className="mx-auto mt-4 block text-[12px] font-bold text-ink/50 underline"
          >
            (Test) Alles zurücksetzen
          </button>
        )}
      </div>

      {/* Try-Archiv */}
      <AnimatePresence>
        {drawer && (
          <motion.div key="dr" className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: 0.2 } }} onClick={() => setDrawer(false)}>
            <motion.div className="max-h-[86vh] w-full max-w-[480px] overflow-y-auto rounded-t-[26px] border-[2.4px] border-b-0 border-ink bg-[#fbf8ff] p-4" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%', transition: { duration: 0.2 } }} transition={{ type: 'spring', stiffness: 220, damping: 26 }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <div className="font-hand text-[30px] font-bold leading-none text-ink">Alle Trys & Verlauf</div>
                <button type="button" onClick={() => setDrawer(false)} className="rounded-full bg-ink/10 p-1.5" aria-label="Schließen">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-1 text-[12px] font-semibold text-ink/60">{st.trys.length} Versuche · gespeichert auf diesem Gerät</div>
              {st.trys.length > 0 && (
                <button type="button" onClick={exportJson} className="mt-2 flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1 text-[12px] font-extrabold text-ink">
                  <Download className="h-3.5 w-3.5" /> Alles als JSON exportieren
                </button>
              )}
              {POSES.map((p, i) => {
                const list = st.trys.filter((t) => t.slot === i)
                if (!list.length) return null
                return (
                  <div key={i} className="mt-4">
                    <div className="text-[12px] font-extrabold uppercase tracking-[0.15em] text-ink/70">
                      Shot {i + 1} · {p.title}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {list.map((t, k) => {
                        const act = st.active[i] === t.id
                        return (
                          <div key={t.id} className={`overflow-hidden rounded-[12px] border-2 ${act ? 'border-[#ff3b6b]' : 'border-ink/20'} bg-white`}>
                            <Photo t={t} className="aspect-square w-full" />
                            <div className="px-1.5 py-1">
                              <div className={`text-[10px] font-extrabold ${act ? 'text-[#ff3b6b]' : 'text-ink/60'}`}>{act ? 'Aktiv' : `Revidiert · Try #${k + 1}`}</div>
                              <div className="text-[10px] font-semibold text-ink/50">{new Date(t.ts).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</div>
                              <div className="mt-1 flex gap-1">
                                {!act && (
                                  <button type="button" onClick={() => update((o) => ({ ...o, active: { ...o.active, [i]: t.id } }))} className="flex-1 rounded-[8px] bg-ink py-1 text-[10px] font-extrabold text-white">
                                    Übernehmen
                                  </button>
                                )}
                                <button type="button" onClick={async () => saveBlob(await dataUrlToBlob(t.img), `try-${i + 1}-${k + 1}.jpg`)} className="rounded-[8px] border border-ink/30 px-1.5 py-1 text-ink" aria-label="Speichern">
                                  <Download className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
              {!st.trys.length && <div className="mt-6 text-center text-[13px] font-semibold text-ink/50">Noch keine Versuche.</div>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
