import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Camera, Upload, RotateCcw, Check, Eye, EyeOff, Download, Send, History, X, Pencil, Sticker as StickerIcon, Trash2, ChevronLeft, Images } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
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
  { title: 'Herz', hint: 'Forme die rechte Herzhälfte ganz am linken Bildrand, etwa auf Stirnhöhe.', maxi: './media/photobooth/maxi1.jpg?v=3' },
  { title: 'Faust-Check', hint: 'Faust zum linken Bildrand, etwa auf Mundhöhe – dort wartet schon eine andere.', maxi: './media/photobooth/maxi2.jpg?v=3' },
  { title: 'Händchen halten', hint: 'Offene Hand zum linken Bildrand, etwa auf Augenhöhe.', maxi: './media/photobooth/maxi3.jpg?v=3' },
  { title: 'Kuss', hint: 'Ganz nah an die Kamera und Kussmund in die Mitte.', maxi: './media/photobooth/maxi4.jpg?v=3' },
]

// ───────────── Pose-Illustrationen (Ghost-Overlay) ─────────────
// Skizzen nach Maxis echten Fotos abgezeichnet (gespiegelt), damit Größe und Handhöhe passen
function PoseArt({ i, stroke = '#fff', opacity = 1, dashed = true }) {
  const s = { fill: 'none', stroke, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: dashed ? '4 3' : undefined }
  const g = { ...s, strokeWidth: 3 }
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" style={{ opacity }} aria-hidden="true">
      <line x1="1.2" y1="6" x2="1.2" y2="94" stroke="#ff8fab" strokeWidth="1.6" strokeDasharray="2 3" />
      {i === 0 && (
        <>
          <ellipse cx="61" cy="37" rx="16" ry="25" {...s} />
          <path d="M100 64 C92 62 80 64 72 66 C64 68 58 64 50 62 C44 61 38 66 34 72 L26 100" {...s} />
          <path d="M100 100 V70" {...s} />
          {/* Herzhälfte am linken Rand, auf Höhe der Stirn */}
          <path d="M1.5 29 C4 22 13 20 18 25 C23 31 20 40 12 46 C8 50 4 54 1.5 58" {...g} />
          <path d="M18 25 C24 34 30 44 34 56 L24 100" {...s} />
        </>
      )}
      {i === 1 && (
        <>
          <ellipse cx="73" cy="42" rx="18" ry="26" {...s} />
          <path d="M100 74 C90 70 76 72 66 74" {...s} />
          {/* Faust am linken Rand auf Mundhöhe */}
          <rect x="2" y="46" width="17" height="17" rx="5" {...g} />
          <path d="M6 46 v3 M10 46 v3 M14 46 v3" {...s} />
          <path d="M19 51 C28 50 38 50 47 52 L58 78" {...s} />
          <path d="M19 61 C28 61 36 61 44 62 L50 80" {...s} />
        </>
      )}
      {i === 2 && (
        <>
          <ellipse cx="80" cy="47" rx="20" ry="38" {...s} />
          {/* offene Hand am linken Rand, ab Augenhöhe */}
          <path d="M2 44 C8 42 18 42 26 44 C30 46 31 52 29 58 C26 66 18 72 8 75 C5 76 3 76 2 75" {...g} />
          <path d="M2 52 C8 51 14 51 20 52 M2 60 C8 60 14 60 19 61 M2 68 C7 68 12 67 16 66" {...s} />
          <path d="M28 46 C36 44 44 44 52 48 C56 54 58 60 62 66" {...s} />
          <path d="M28 58 C36 58 44 60 50 64 L56 100" {...s} />
        </>
      )}
      {i === 3 && (
        <>
          <ellipse cx="54" cy="44" rx="34" ry="46" {...s} />
          {/* Kussmund in der Mitte, ganz nah an der Kamera */}
          <path d="M40 66 C44 62 48 62 50 64 C52 62 57 62 60 66 C57 72 44 72 40 66 Z" {...g} />
          <path d="M38 34 C42 32 46 32 48 34 M58 34 C60 32 64 32 68 34" {...s} />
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

// ───────────── Skizzen-Stil ─────────────
const INK = '#161616'
const PAPER = '#f4f2ec'
const HAND = "'Caveat', 'Bradley Hand', cursive"
const SKETCH_CSS = `
  .sk { border: 2.5px solid ${INK}; border-radius: 16px 5px 18px 6px / 6px 18px 5px 16px; background: #fbfaf6; }
  .sk2 { border: 2.5px solid ${INK}; border-radius: 10px 4px 12px 5px / 5px 12px 4px 10px; box-shadow: inset 0 0 0 7px #fbfaf6, inset 0 0 0 9.5px ${INK}; background: #fbfaf6; }
  .skbtn { border: 2.5px solid ${INK}; border-radius: 14px 5px 15px 6px / 6px 15px 5px 14px; background: #fff; font-weight: 700; color: ${INK}; transition: transform .1s; }
  .skbtn:active { transform: translate(1px, 2px) rotate(-0.5deg); }
  .hand { font-family: ${HAND}; }
  .pb-paper { background-color: ${PAPER}; background-image: radial-gradient(rgba(0,0,0,0.035) 1px, transparent 1px); background-size: 7px 7px; }
`

// gezeichnete Linie, die sich selbst „malt“
function D({ d, w = 2.6, delay = 0, fill = 'none', dur = 0.9, ...rest }) {
  return <motion.path d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: dur, delay, ease: 'easeInOut' }} {...rest} />
}
// leicht wackeliges Rechteck
const wr = (x, y, w, h, j = 1.6) => `M${x} ${y + j * 0.3} L${x + w * 0.5} ${y - j * 0.4} L${x + w} ${y + j * 0.2} L${x + w + j * 0.3} ${y + h * 0.5} L${x + w - j * 0.2} ${y + h} L${x + w * 0.5} ${y + h + j * 0.5} L${x} ${y + h - j * 0.2} L${x - j * 0.3} ${y + h * 0.5} Z`

// ───────────── Kabine von außen ─────────────
function BoothOutside({ onEnter, leaving }) {
  return (
    <motion.div className="relative" animate={leaving ? { scale: 2.4, x: '-8%', opacity: 0 } : { scale: 1, opacity: 1 }} transition={{ duration: 0.85, ease: [0.5, 0, 0.7, 0.4] }} style={{ transformOrigin: '62% 60%' }}>
      <svg viewBox="0 0 400 430" className="block w-full overflow-visible" aria-hidden="true">
        <defs>
          <filter id="pb-rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="2.2" />
          </filter>
          <pattern id="pb-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={INK} strokeWidth="1.4" />
          </pattern>
        </defs>
        <g filter="url(#pb-rough)">
          {/* Schild */}
          <D d={wr(28, 18, 250, 58)} delay={0} />
          <D d={wr(36, 25, 234, 44)} delay={0.15} w={2} />
          <motion.text x="153" y="58" textAnchor="middle" textLength="200" lengthAdjust="spacingAndGlyphs" fontSize="30" fontFamily="Inter, system-ui, sans-serif" fontWeight="500" fill={INK} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            PHOTOBOOTH
          </motion.text>
          <D d="M70 76 V96 M78 76 V96 M226 76 V96 M234 76 V96" delay={0.3} w={2} />
          {/* Kabine */}
          <D d={wr(20, 96, 362, 300)} delay={0.2} dur={1.2} />
          <D d="M20 112 L382 112" delay={0.4} />
          <D d="M200 112 L202 396" delay={0.5} />
          <D d="M300 112 L301 396" delay={0.55} />
          {/* Schaufenster mit Maxis Streifen */}
          <D d={wr(38, 128, 144, 104)} delay={0.6} />
          <D d={wr(46, 136, 128, 88)} delay={0.7} w={2} />
          <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
            <g transform="rotate(-4 110 180)">
              <rect x="94" y="142" width="34" height="76" fill="#fff" stroke={INK} strokeWidth="1.6" />
              {[0, 1, 2, 3].map((k) => (
                <g key={k}>
                  <rect x="97" y={145 + k * 18} width="14" height="15" fill="url(#pb-hatch)" stroke={INK} strokeWidth="1" />
                  <rect x="111" y={145 + k * 18} width="14" height="15" fill="none" stroke={INK} strokeWidth="1" strokeDasharray="2 2" />
                </g>
              ))}
            </g>
          </motion.g>
          {/* Münzschlitz */}
          <D d={wr(64, 262, 30, 30)} delay={0.8} w={2.2} />
          <D d="M79 270 V284 M74 279 L79 284 L84 279" delay={0.9} w={1.8} />
          <D d={wr(64, 298, 30, 62)} delay={0.85} w={2.2} />
          <D d="M73 306 V352 M85 306 V352 M73 330 H85" delay={0.95} w={1.6} />
          {/* Vorhang */}
          {[214, 232, 250, 268, 286].map((x, k) => (
            <D key={x} d={`M${x} 114 C${x - 8} 160 ${x + 10} 200 ${x - 4} 250 C${x - 10} 290 ${x + 6} 320 ${x + 2} 352`} delay={0.7 + k * 0.08} w={2} />
          ))}
          <D d="M206 352 C230 360 260 344 296 356" delay={1.1} w={2} />
          {/* Hocker */}
          <D d="M226 356 C226 346 286 346 286 356 C286 366 226 366 226 356 Z" delay={1.15} w={2.2} />
          <D d="M252 366 V388 M266 366 V388 M238 392 C240 384 280 384 282 392 C280 398 240 398 238 392Z" delay={1.25} w={2} />
          {/* Spiegel */}
          <D d={wr(314, 130, 54, 120)} delay={0.75} />
          <D d="M326 146 l12 -8 M328 154 l14 -10 M344 238 l14 -10 M350 244 l10 -7" delay={1.2} w={1.6} />
        </g>
        {/* Handschrift-Notizen */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
          <D d="M172 236 C180 244 178 252 170 256" delay={1.5} w={1.8} />
          <D d="M166 238 L172 234 L176 241" delay={1.6} w={1.8} />
          <text x="146" y="270" textAnchor="middle" fontSize="16" fontFamily={HAND} fontWeight="700" fill={INK}>
            Maxis Reihe
          </text>
          <text x="146" y="286" textAnchor="middle" fontSize="16" fontFamily={HAND} fontWeight="700" fill={INK}>
            ist schon fertig
          </text>
        </motion.g>
        {/* Zettel am Münzschlitz */}
        <motion.g initial={{ opacity: 0, rotate: -20, x: -10 }} animate={{ opacity: 1, rotate: 0, x: 0 }} transition={{ delay: 1.8, type: 'spring', stiffness: 120 }} style={{ originX: '120px', originY: '330px' }}>
          <g transform="translate(4 22) rotate(-7 128 330)">
            <rect x="100" y="310" width="78" height="46" fill="#fff6b8" stroke={INK} strokeWidth="1.4" />
            <rect x="126" y="304" width="26" height="10" fill="rgba(200,200,200,0.7)" transform="rotate(4 139 309)" />
            <text x="139" y="330" textAnchor="middle" fontSize="15" fontFamily={HAND} fontWeight="700" fill={INK}>
              schon bezahlt!
            </text>
            <text x="139" y="348" textAnchor="middle" fontSize="14" fontFamily={HAND} fill={INK}>
              – M.
            </text>
          </g>
        </motion.g>
        {/* Preis-Plakette */}
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 2, type: 'spring', stiffness: 160, damping: 10 }} style={{ originX: '342px', originY: '312px' }}>
          <path d="M342 282 C366 282 374 298 372 314 C370 332 356 342 340 340 C322 338 310 326 312 310 C314 292 326 282 342 282Z" fill="#fbfaf6" stroke={INK} strokeWidth="2.2" />
          <text x="342" y="308" textAnchor="middle" fontSize="19" fontFamily={HAND} fontWeight="700" fill={INK}>
            0 €
          </text>
          <text x="342" y="327" textAnchor="middle" fontSize="15" fontFamily={HAND} fontWeight="700" fill={INK}>
            = 4 Bilder
          </text>
        </motion.g>
      </svg>
      {/* Eintreten-Schild am Vorhang */}
      <motion.button
        type="button"
        onClick={onEnter}
        initial={{ opacity: 0, y: -14, rotate: -8 }}
        animate={{ opacity: 1, y: 0, rotate: [-2, 2, -2] }}
        transition={{ opacity: { delay: 1.6 }, y: { delay: 1.6, type: 'spring' }, rotate: { delay: 2, duration: 2.6, repeat: Infinity, ease: 'easeInOut' } }}
        className="skbtn absolute flex items-center gap-1.5 px-3 py-1.5 text-[17px]"
        style={{ left: '52%', top: '50%', background: '#fbfaf6', boxShadow: `inset 0 0 0 3px #fbfaf6, inset 0 0 0 5px ${INK}` }}
      >
        eintreten <span aria-hidden="true">→</span>
      </motion.button>
    </motion.div>
  )
}

// Umschalter s/w ↔ Farbe (gezeichneter Hebel)
function Lever({ color, onToggle }) {
  return (
    <button type="button" onClick={onToggle} className="flex items-center gap-4 text-[18px]" aria-label="Farbe umschalten">
      <span className={color ? 'opacity-40' : 'font-bold'}>s/w</span>
      <svg viewBox="0 0 70 34" className="h-8 w-16" aria-hidden="true">
        <rect x="6" y="11" width="58" height="12" rx="6" fill="#fbfaf6" stroke={INK} strokeWidth="2.4" />
        <motion.g animate={{ x: color ? 26 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
          <circle cx="20" cy="17" r="12" fill="#fbfaf6" stroke={INK} strokeWidth="2.4" />
          <circle cx="20" cy="17" r="4" fill={INK} />
        </motion.g>
      </svg>
      <span className={color ? 'font-bold' : 'opacity-40'}>Farbe</span>
    </button>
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
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)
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

  const enter = () => {
    if (leaving) return
    startLoop()
    startCam()
    setLeaving(true)
    beep(520, 0.25, 0.05)
    setTimeout(() => {
      setPhase('shoot')
      setLeaving(false)
    }, 820)
  }

  // ───────────── Ansichten ─────────────
  const reviewTry = review ? tryById(review) : null
  const colorMode = st.filter !== 'bw'
  const allDone = [0, 1, 2, 3].every((i) => st.active[i])

  const slotBar = (
    <div className="flex items-center justify-center gap-2">
      {POSES.map((p, i) => {
        const t = activeOf(i)
        const cur = phase === 'shoot' && i === slot
        const n = st.trys.filter((x) => x.slot === i).length
        return (
          <button key={i} type="button" onClick={() => goSlot(i)} className="sk relative h-12 w-12 overflow-hidden !rounded-[8px_3px_9px_4px]" style={cur ? { boxShadow: `0 0 0 3px ${PAPER}, 0 0 0 5px #ff3b6b` } : undefined} aria-label={`Shot ${i + 1}`}>
            {t ? <Photo t={t} filter={st.filter} className="h-full w-full" /> : <span className="hand text-[22px] font-bold">{i + 1}</span>}
            {n > 1 && <span className="absolute right-0.5 top-0.5 rounded-full bg-[#161616] px-1 text-[9px] font-extrabold text-white">{n}</span>}
          </button>
        )
      })}
    </div>
  )

  return (
    <DoorLayout door={door}>
      <style>{SKETCH_CSS}</style>
      <motion.div
        className="pb-paper fixed inset-0 z-[70] overflow-y-auto text-[#161616]"
        initial={{ clipPath: 'circle(0% at 50% 45%)' }}
        animate={{ clipPath: 'circle(150% at 50% 45%)' }}
        transition={{ duration: 0.9, ease: [0.6, 0, 0.3, 1] }}
        onClickCapture={() => !loopRef.current && startLoop()}
      >
        <div className={`mx-auto w-full max-w-[460px] px-4 pb-16 ${isTestMode ? 'pt-[52px]' : 'pt-[max(14px,env(safe-area-inset-top))]'}`}>
          {/* Kopfzeile */}
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => navigate('/')} className="skbtn flex items-center gap-1 px-3 py-1 text-[14px]">
              <ChevronLeft className="h-4 w-4" /> Zurück zur Winterwelt
            </button>
            <div className="hand text-[24px] font-bold">Türchen {door.day}</div>
          </div>

          {/* ── Außen ── */}
          {phase === 'booth' && (
            <div className="mt-[8vh]">
              <BoothOutside onEnter={enter} leaving={leaving} />
              <motion.div className="hand mt-4 text-center text-[22px] leading-tight" initial={{ opacity: 0 }} animate={{ opacity: leaving ? 0 : 1 }} transition={{ delay: leaving ? 0 : 2.2 }}>
                Eure Bilder werden zusammen gedruckt –<br />
                du machst nur noch deine Hälfte.
              </motion.div>
            </div>
          )}

          {/* ── Innen: Aufnahme ── */}
          {phase === 'shoot' && (
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="mt-5">
              {/* Anzeige-Display */}
              <div className="sk2 flex items-center gap-3 px-4 py-3">
                <div className="flex h-[58px] w-[96px] shrink-0 overflow-hidden rounded-[6px] border-2 border-[#161616]">
                  <div className="hand flex w-1/2 items-center justify-center border-r-2 border-dashed border-[#161616] bg-[repeating-linear-gradient(45deg,#ddd_0_2px,transparent_2px_6px)] text-[22px] font-bold">M</div>
                  <div className="w-1/2 bg-[#fbfaf6]">
                    <PoseArt i={slot} stroke={INK} dashed={false} />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-60">
                    Bild {slot + 1} von 4 · deine Hälfte
                  </div>
                  <div className="hand text-[30px] font-bold leading-none">{POSES[slot].title}</div>
                  <div className="mt-0.5 text-[13px] leading-snug opacity-75">{POSES[slot].hint}</div>
                </div>
              </div>

              <div className="mt-4">{slotBar}</div>
              <div className="mt-2 flex justify-center gap-4 text-[13px] font-semibold">
                {[
                  ['normal', 'Normal produzieren'],
                  ['revise', 'Revidieren'],
                ].map(([m, l]) => (
                  <button key={m} type="button" onClick={() => setMode(m)} className={mode === m ? 'underline decoration-2 underline-offset-4' : 'opacity-50'}>
                    {l}
                  </button>
                ))}
              </div>

              {/* Kamera-Fenster */}
              <div className="relative ml-[17%] mt-4 w-[76%]">
                <div className="hand absolute -left-[22%] top-[40%] w-[19%] text-[16px] font-bold leading-none">
                  Augen-
                  <br />
                  höhe
                  <svg viewBox="0 0 40 16" className="mt-0.5 w-full" aria-hidden="true">
                    <path d="M2 8 C14 6 26 6 36 8 M30 3 L37 8 L30 13" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="sk2 p-[14px]">
                  {reveal !== null ? (
                    <div className="relative">
                      <div className="relative grid aspect-[2/1] grid-cols-2 overflow-hidden border-2 border-[#161616] bg-[#ddd]">
                        <motion.div className="relative overflow-hidden" initial={{ x: '-110%' }} animate={{ x: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 }}>
                          <img src={POSES[reveal].maxi} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter: FILTERS.find((f) => f.id === st.filter)?.css }} />
                        </motion.div>
                        <Photo t={activeOf(reveal)} filter={st.filter} className="h-full w-full" />
                        <motion.div className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,255,255,0.95),transparent)]" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ delay: 1, duration: 0.8 }} />
                      </div>
                      <div className="hand mt-2 flex justify-between px-1 text-[17px] font-bold">
                        <span>← Maxi</span>
                        <span>du →</span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative aspect-square overflow-hidden border-2 border-[#161616] bg-[#2b2b2b]">
                      {reviewTry ? (
                        <div className="absolute inset-0 touch-none" onPointerDown={onPanDown} onPointerMove={onPanMove} onPointerUp={() => (panRef.current = null)} onPointerCancel={() => (panRef.current = null)}>
                          <Photo t={reviewTry} filter={st.filter} className="h-full w-full" />
                          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                            {Array.from({ length: 9 }).map((_, k) => (
                              <div key={k} className="border border-white/15" />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <>
                          {cam === 'on' && <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" style={{ transform: 'scaleX(-1)', filter: colorMode ? 'none' : 'grayscale(1) contrast(1.1)' }} />}
                          {cam !== 'on' && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white/85">
                              <Camera className="h-9 w-9" />
                              <div className="text-[14px] font-semibold">{cam === 'error' ? 'Kein Kamerazugriff – lade einfach ein Foto hoch.' : 'Kamera ist aus.'}</div>
                              {cam !== 'error' && (
                                <button type="button" onClick={startCam} className="skbtn px-4 py-1.5 text-[14px]">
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
                              <motion.div key={count} className="hand pointer-events-none absolute inset-0 flex items-center justify-center text-[140px] font-bold text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.5)]" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                                {count}
                              </motion.div>
                            )}
                          </AnimatePresence>
                          <button type="button" onClick={() => setGhost((g) => !g)} className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold text-white">
                            {ghost ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />} Vorlage
                          </button>
                        </>
                      )}
                      {flash && <div className="pointer-events-none absolute inset-0 bg-white" />}
                    </div>
                  )}
                </div>
                {/* Plakette */}
                <div className="hand absolute -bottom-6 -right-6 flex h-[74px] w-[74px] rotate-[8deg] flex-col items-center justify-center rounded-[50%_46%_52%_44%/48%_52%_46%_50%] border-[2.4px] border-[#161616] bg-[#fbfaf6] text-center leading-none">
                  <span className="text-[19px] font-bold">0 €</span>
                  <span className="text-[14px] font-bold">bezahlt</span>
                  <span className="text-[13px]">von M.</span>
                </div>
              </div>

              {/* Bedienung */}
              {reveal !== null ? (
                <div className="mt-8">
                  <div className="hand text-center text-[30px] font-bold leading-none">Zusammen: {POSES[reveal].title}</div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setReveal(null)
                        setReview(null)
                      }}
                      className="skbtn flex items-center justify-center gap-2 py-3 text-[15px]"
                    >
                      <RotateCcw className="h-4 w-4" /> Nochmal
                    </button>
                    <button type="button" onClick={nextAfterReveal} className="skbtn py-3 text-[15px]" style={{ background: '#7fd99a' }}>
                      {allDone ? 'Zum Fotostreifen' : 'Nächstes Bild'}
                    </button>
                  </div>
                </div>
              ) : reviewTry ? (
                <div className="mt-8">
                  <div className="sk flex items-center gap-3 px-3 py-2">
                    <span className="text-[12px] font-bold opacity-70">Zoom</span>
                    <input type="range" min="1" max="2.2" step="0.01" value={reviewTry.adj.z} onChange={(e) => setAdj({ z: parseFloat(e.target.value) })} className="w-full accent-[#161616]" />
                  </div>
                  <div className="hand mt-1 text-center text-[16px]">zum Ausrichten das Bild verschieben</div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setReview(null)} className="skbtn flex items-center justify-center gap-2 py-3 text-[15px]">
                      <RotateCcw className="h-4 w-4" /> Neuer Take
                    </button>
                    <button type="button" onClick={accept} className="skbtn flex items-center justify-center gap-2 py-3 text-[15px]" style={{ background: '#7fd99a' }}>
                      <Check className="h-5 w-5" /> Passt – weiter
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mt-8 flex justify-center">
                    <Lever color={colorMode} onToggle={() => update((o) => ({ ...o, filter: o.filter === 'bw' ? 'orig' : 'bw' }))} />
                  </div>
                  <div className="mt-5 flex items-stretch gap-3">
                    <div className="sk grid flex-1 grid-cols-3 divide-x-2 divide-[#161616] py-3 text-[12.5px] leading-snug">
                      {[
                        ['1', 'Skizze ansehen – deine Hälfte ist rechts'],
                        ['2', 'grünen Knopf drücken, 3-2-1 lächeln'],
                        ['3', 'eure Hälften werden zusammen gedruckt'],
                      ].map(([n, t]) => (
                        <div key={n} className="px-2">
                          <span className="hand mr-1 text-[26px] font-bold leading-none">{n}</span>
                          {t}
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="hand text-[18px] font-bold leading-none">los</div>
                      <div className="sk mt-1 flex flex-1 flex-col items-center justify-between gap-3 px-2.5 py-3">
                        <motion.button type="button" onClick={shoot} disabled={cam !== 'on'} whileTap={{ scale: 0.88 }} className="h-11 w-11 rounded-full border-[2.6px] border-[#161616] bg-[#6fd18c] disabled:opacity-40" aria-label="Foto aufnehmen" />
                        <button type="button" onClick={() => fileRef.current?.click()} className="flex h-9 w-6 items-center justify-center rounded-[3px] border-[2.4px] border-[#161616]" aria-label="Foto hochladen">
                          <Upload className="h-3 w-3" />
                        </button>
                        <button type="button" onClick={() => setDrawer(true)} className="flex h-9 w-9 items-center justify-center rounded-[3px] border-[2.4px] border-[#161616]" aria-label="Alle Trys">
                          <History className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  {doneCount === 4 && (
                    <button type="button" onClick={finishShoot} className="skbtn mt-4 w-full py-3 text-[16px]" style={{ background: '#7fd99a' }}>
                      Zum Fotostreifen
                    </button>
                  )}
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
            </motion.div>
          )}

          {/* ── Streifen ── */}
          {phase === 'strip' && (
            <div className="mt-5">
              <div className="hand text-center text-[30px] font-bold leading-none">Euer Streifen ist gedruckt!</div>
              {/* Ausgabeschacht */}
              <div className="relative mx-auto mt-4 w-[88%]">
                <div className="sk relative z-[1] flex h-[44px] items-center justify-center !rounded-[10px_4px_12px_5px]">
                  <div className="h-[7px] w-[72%] rounded-full bg-[#161616]" />
                </div>
                <div className="relative -mt-3 overflow-hidden pt-3">
                  <motion.div ref={stripRef} initial={{ y: '-100%' }} animate={{ y: 0 }} transition={{ duration: 2.2, ease: [0.3, 0.6, 0.3, 1], delay: 0.3 }} className="relative mx-auto w-[82%] border-2 border-[#161616] shadow-[4px_6px_0_rgba(0,0,0,0.12)]" style={{ aspectRatio: `${SW} / ${SH}`, background: st.frame }} onPointerMove={onStMove} onPointerUp={onStUp} onClick={() => setSelSticker(null)}>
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
                      <div key={s.id} className={`absolute touch-none ${tool === 'draw' ? 'pointer-events-none' : ''}`} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: `${s.s * 100}%`, transform: `translate(-50%,-50%) rotate(${s.r}deg)`, aspectRatio: '1' }} onPointerDown={(e) => onStDown(e, s)} onClick={(e) => e.stopPropagation()}>
                        <img src={stickerUrl(s.k)} alt="" draggable={false} className="h-full w-full" />
                        {selSticker === s.id && (
                          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => removeSticker(s.id)} className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#161616] text-white" aria-label="Sticker entfernen">
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </motion.div>
                </div>
              </div>

              {/* Studio */}
              <div className="sk mt-6 space-y-4 p-4">
                <div>
                  <div className="hand mb-1 text-[20px] font-bold leading-none">Filter</div>
                  <div className="flex flex-wrap gap-2">
                    {FILTERS.map((f) => (
                      <button key={f.id} type="button" onClick={() => update((o) => ({ ...o, filter: f.id }))} className="skbtn px-3 py-1 text-[13px]" style={st.filter === f.id ? { background: INK, color: '#fff' } : undefined}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="hand mb-1 text-[20px] font-bold leading-none">Rahmen</div>
                  <div className="flex gap-2.5">
                    {FRAMES.map((c) => (
                      <button key={c} type="button" onClick={() => update((o) => ({ ...o, frame: c }))} className="h-8 w-8 rounded-full border-[2.4px] border-[#161616]" style={{ background: c, boxShadow: st.frame === c ? `0 0 0 2px ${PAPER}, 0 0 0 4px #ff3b6b` : undefined }} aria-label="Rahmenfarbe" />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setTool((t) => (t === 'sticker' ? 'none' : 'sticker'))} className="skbtn flex items-center justify-center gap-2 py-2 text-[14px]" style={tool === 'sticker' ? { background: INK, color: '#fff' } : undefined}>
                    <StickerIcon className="h-4 w-4" /> Sticker
                  </button>
                  <button type="button" onClick={() => setTool((t) => (t === 'draw' ? 'none' : 'draw'))} className="skbtn flex items-center justify-center gap-2 py-2 text-[14px]" style={tool === 'draw' ? { background: INK, color: '#fff' } : undefined}>
                    <Pencil className="h-4 w-4" /> Zeichnen
                  </button>
                </div>
                {tool === 'sticker' && (
                  <div className="grid grid-cols-4 gap-2">
                    {Object.keys(STICKERS).map((k) => (
                      <button key={k} type="button" onClick={() => addSticker(k)} className="aspect-square rounded-[10px] border-2 border-[#161616]/20 bg-white p-1.5 active:scale-95">
                        <img src={stickerUrl(k)} alt="" className="h-full w-full" />
                      </button>
                    ))}
                    <div className="hand col-span-4 text-center text-[15px]">antippen · auf dem Streifen verschieben · X entfernt</div>
                  </div>
                )}
                {tool === 'draw' && (
                  <div className="flex items-center gap-2">
                    {['#ff3b6b', '#ffd23f', '#2c4aa8', '#1d1b2e', '#ffffff'].map((c) => (
                      <button key={c} type="button" onClick={() => setPenColor(c)} className="h-8 w-8 rounded-full border-[2.4px] border-[#161616]" style={{ background: c, boxShadow: penColor === c ? `0 0 0 2px ${PAPER}, 0 0 0 4px #ff3b6b` : undefined }} aria-label="Stiftfarbe" />
                    ))}
                    <button type="button" onClick={clearDrawing} className="skbtn ml-auto flex items-center gap-1 px-3 py-1 text-[12px]">
                      <Trash2 className="h-3.5 w-3.5" /> Löschen
                    </button>
                  </div>
                )}
              </div>

              <button type="button" onClick={exportStrip} className="skbtn mt-4 flex w-full items-center justify-center gap-2 py-3 text-[16px]" style={{ background: '#7fd99a' }}>
                <Download className="h-5 w-5" /> Fertigen Streifen exportieren (PNG)
              </button>
              <div className="sk mt-3 p-3">
                <label className="flex items-center gap-2 text-[13px] font-semibold">
                  <input type="checkbox" checked={withTrys} onChange={(e) => setWithTrys(e.target.checked)} className="h-4 w-4 accent-[#161616]" />
                  Auch alle {st.trys.length} Trys (Outtakes) mitschicken
                </label>
                <button type="button" onClick={notify} disabled={sending} className="skbtn mt-2 flex w-full items-center justify-center gap-2 py-2.5 text-[15px] disabled:opacity-60" style={{ background: '#9db7ff' }}>
                  <Send className="h-4 w-4" /> {sending ? 'Wird gesendet …' : 'Maxi Bescheid geben'}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => goSlot(0)} className="skbtn flex items-center justify-center gap-2 py-2.5 text-[14px]">
                  <ChevronLeft className="h-4 w-4" /> Bilder bearbeiten
                </button>
                <button type="button" onClick={() => setDrawer(true)} className="skbtn flex items-center justify-center gap-2 py-2.5 text-[14px]">
                  <Images className="h-4 w-4" /> Alle Trys & Verlauf
                </button>
              </div>
            </div>
          )}

          {isTestMode && (
            <button
              type="button"
              onClick={() => {
                store().removeItem(KEY)
                setSt(loadState())
                setSlot(0)
                setReview(null)
                setReveal(null)
                setLeaving(false)
                stopCam()
                setPhase('booth')
              }}
              className="mx-auto mt-8 block text-[12px] font-semibold underline opacity-50"
            >
              (Test) Alles zurücksetzen
            </button>
          )}
        </div>

        {/* Try-Archiv */}
        <AnimatePresence>
          {drawer && (
            <motion.div key="dr" className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: 0.2 } }} onClick={() => setDrawer(false)}>
              <motion.div className="pb-paper max-h-[86vh] w-full max-w-[480px] overflow-y-auto rounded-t-[22px] border-[2.5px] border-b-0 border-[#161616] p-4" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%', transition: { duration: 0.2 } }} transition={{ type: 'spring', stiffness: 220, damping: 26 }} onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                  <div className="hand text-[32px] font-bold leading-none">Alle Trys & Verlauf</div>
                  <button type="button" onClick={() => setDrawer(false)} className="skbtn p-1" aria-label="Schließen">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-1 text-[12px] opacity-60">{st.trys.length} Versuche · gespeichert auf diesem Gerät</div>
                {st.trys.length > 0 && (
                  <button type="button" onClick={exportJson} className="skbtn mt-2 flex items-center gap-1.5 px-3 py-1 text-[12px]">
                    <Download className="h-3.5 w-3.5" /> Alles als JSON exportieren
                  </button>
                )}
                {POSES.map((p, i) => {
                  const list = st.trys.filter((t) => t.slot === i)
                  if (!list.length) return null
                  return (
                    <div key={i} className="mt-4">
                      <div className="hand text-[22px] font-bold leading-none">
                        Bild {i + 1} · {p.title}
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {list.map((t, k) => {
                          const act = st.active[i] === t.id
                          return (
                            <div key={t.id} className="overflow-hidden rounded-[8px] border-2 bg-white" style={{ borderColor: act ? '#ff3b6b' : 'rgba(22,22,22,0.25)' }}>
                              <Photo t={t} className="aspect-square w-full" />
                              <div className="px-1.5 py-1">
                                <div className="text-[10px] font-bold" style={{ color: act ? '#ff3b6b' : 'rgba(22,22,22,0.6)' }}>
                                  {act ? 'Aktiv' : `Revidiert · Try #${k + 1}`}
                                </div>
                                <div className="text-[10px] opacity-50">{new Date(t.ts).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</div>
                                <div className="mt-1 flex gap-1">
                                  {!act && (
                                    <button type="button" onClick={() => update((o) => ({ ...o, active: { ...o.active, [i]: t.id } }))} className="flex-1 rounded-[6px] bg-[#161616] py-1 text-[10px] font-bold text-white">
                                      Übernehmen
                                    </button>
                                  )}
                                  <button type="button" onClick={async () => saveBlob(await dataUrlToBlob(t.img), `try-${i + 1}-${k + 1}.jpg`)} className="rounded-[6px] border border-[#161616]/30 px-1.5 py-1" aria-label="Speichern">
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
                {!st.trys.length && <div className="mt-6 text-center text-[13px] opacity-50">Noch keine Versuche.</div>}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {toast && (
            <motion.div key="t" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="sk fixed bottom-6 left-0 right-0 z-[90] mx-auto w-[88%] max-w-[360px] px-4 py-2.5 text-center text-[14px] font-semibold">
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </DoorLayout>
  )
}

// ───────────── Maxis eigene Aufnahme-Seite (#/maxi-booth) ─────────────
const MAXI_HINTS = [
  'Forme mit deiner Hand die linke Herzhälfte – ganz am rechten Bildrand.',
  'Streck deine Faust zum rechten Bildrand.',
  'Greif mit offener Hand zum rechten Bildrand.',
  'Lehn dich nach rechts und spitz die Lippen zum Bildrand.',
]
const MAXI_KEY = 'maxi-halves-v1'

export function MaxiBooth() {
  const navigate = useNavigate()
  const [shots, setShots] = useState(() => {
    try {
      const a = JSON.parse(localStorage.getItem(MAXI_KEY) || '[]')
      return Array.isArray(a) ? a.concat([null, null, null, null]).slice(0, 4) : [null, null, null, null]
    } catch {
      return [null, null, null, null]
    }
  })
  const [slot, setSlot] = useState(() => Math.max(0, shots.findIndex((x) => !x)))
  const [cam, setCam] = useState('off')
  const [count, setCount] = useState(0)
  const [flash, setFlash] = useState(false)
  const [review, setReview] = useState(false)
  const [done, setDone] = useState(() => shots.every(Boolean))
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const fileRef = useRef(null)

  const save = (arr) => {
    setShots(arr)
    try {
      localStorage.setItem(MAXI_KEY, JSON.stringify(arr))
    } catch {
      /* voll */
    }
  }
  const startCam = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
      streamRef.current = s
      setCam('on')
    } catch {
      setCam('error')
    }
  }
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), [])
  useEffect(() => {
    if (cam === 'on' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play().catch(() => {})
    }
  }, [cam, review, done, slot])

  const put = (img) => {
    const a = [...shots]
    a[slot] = img
    save(a)
    setReview(true)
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
    g.scale(-1, 1)
    g.drawImage(v, (v.videoWidth - m) / 2, (v.videoHeight - m) / 2, m, m, 0, 0, SIZE, SIZE)
    put(c.toDataURL('image/jpeg', 0.88))
    shutter()
    setFlash(true)
    setTimeout(() => setFlash(false), 180)
  }
  const shoot = () => {
    if (count || cam !== 'on') return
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
      put(c.toDataURL('image/jpeg', 0.88))
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  const ok = () => {
    setReview(false)
    const next = shots.findIndex((x, i) => !x && i !== slot)
    if (next < 0) {
      setDone(true)
      streamRef.current?.getTracks().forEach((t) => t.stop())
      setCam('off')
      confetti({ particleCount: 100, spread: 90, origin: { y: 0.4 }, zIndex: 9999 })
    } else setSlot(next)
  }
  const redo = (i) => {
    setSlot(i)
    setDone(false)
    setReview(false)
    if (cam !== 'on') startCam()
  }
  const exportAll = async () => {
    const files = await Promise.all(shots.map(async (u, i) => new File([await dataUrlToBlob(u)], `maxi${i + 1}.jpg`, { type: 'image/jpeg' })))
    if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files })
        return
      } catch (e) {
        if (e?.name === 'AbortError') return
      }
    }
    for (const f of files) {
      await saveBlob(f, f.name)
      await new Promise((r) => setTimeout(r, 400))
    }
  }

  const cur = shots[slot]
  return (
    <div className="pb-paper fixed inset-0 z-[70] overflow-y-auto text-[#161616]">
      <style>{SKETCH_CSS}</style>
      <div className="mx-auto w-full max-w-[460px] px-4 pb-16 pt-[max(14px,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate('/')} className="skbtn flex items-center gap-1 px-3 py-1 text-[14px]">
            <ChevronLeft className="h-4 w-4" /> Kalender
          </button>
          <div className="hand text-[24px] font-bold">Maxis Seite</div>
        </div>
        <div className="hand mt-4 text-center text-[34px] font-bold leading-none">Deine 4 Hälften</div>
        <div className="mt-1 text-center text-[13px] opacity-70">Du bist links im Streifen – die Geste immer an den rechten Bildrand.</div>

        <div className="mt-4 flex justify-center gap-2">
          {shots.map((u, i) => (
            <button key={i} type="button" onClick={() => redo(i)} className="sk relative h-12 w-12 overflow-hidden !rounded-[8px_3px_9px_4px]" style={i === slot && !done ? { boxShadow: `0 0 0 3px ${PAPER}, 0 0 0 5px #ff3b6b` } : undefined}>
              {u ? <img src={u} alt="" className="h-full w-full object-cover" /> : <span className="hand text-[22px] font-bold">{i + 1}</span>}
            </button>
          ))}
        </div>

        {!done ? (
          <>
            <div className="sk2 mt-4 px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-60">Bild {slot + 1} von 4 · deine Hälfte</div>
              <div className="hand text-[30px] font-bold leading-none">{POSES[slot].title}</div>
              <div className="mt-0.5 text-[13px] opacity-75">{MAXI_HINTS[slot]}</div>
            </div>
            <div className="sk2 mx-auto mt-4 w-[86%] p-[14px]">
              <div className="relative aspect-square overflow-hidden border-2 border-[#161616] bg-[#2b2b2b]">
                {review && cur ? (
                  <img src={cur} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <>
                    {cam === 'on' && <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" style={{ transform: 'scaleX(-1)' }} />}
                    {cam !== 'on' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center text-white/85">
                        <Camera className="h-9 w-9" />
                        {cam === 'error' ? <div className="px-6 text-[14px]">Kein Kamerazugriff – lade ein Foto hoch.</div> : (
                          <button type="button" onClick={startCam} className="skbtn px-4 py-1.5 text-[14px]">
                            Kamera starten
                          </button>
                        )}
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0" style={{ transform: 'scaleX(-1)' }}>
                      <PoseArt i={slot} opacity={0.75} />
                    </div>
                    <AnimatePresence>
                      {count > 0 && (
                        <motion.div key={count} className="hand pointer-events-none absolute inset-0 flex items-center justify-center text-[140px] font-bold text-white" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                          {count}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
                {flash && <div className="absolute inset-0 bg-white" />}
              </div>
            </div>
            {review ? (
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setReview(false)} className="skbtn flex items-center justify-center gap-2 py-3 text-[15px]">
                  <RotateCcw className="h-4 w-4" /> Nochmal
                </button>
                <button type="button" onClick={ok} className="skbtn flex items-center justify-center gap-2 py-3 text-[15px]" style={{ background: '#7fd99a' }}>
                  <Check className="h-5 w-5" /> Passt
                </button>
              </div>
            ) : (
              <div className="mt-5 flex items-center justify-center gap-6">
                <button type="button" onClick={() => fileRef.current?.click()} className="skbtn flex h-11 w-11 items-center justify-center !p-0" aria-label="Foto hochladen">
                  <Upload className="h-5 w-5" />
                </button>
                <motion.button type="button" onClick={shoot} disabled={cam !== 'on'} whileTap={{ scale: 0.88 }} className="h-16 w-16 rounded-full border-[2.8px] border-[#161616] bg-[#6fd18c] disabled:opacity-40" aria-label="Foto aufnehmen" />
                <div className="w-11" />
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          </>
        ) : (
          <>
            <div className="sk2 mt-5 space-y-2 p-4">
              {shots.map((u, i) => (
                <div key={i} className="grid aspect-[2/1] grid-cols-2 overflow-hidden border-2 border-[#161616]">
                  <img src={u} alt="" className="h-full w-full object-cover" />
                  <div className="hand flex items-center justify-center border-l-2 border-dashed border-[#161616] bg-[#fbfaf6] text-[20px] font-bold opacity-60">Angelina</div>
                </div>
              ))}
            </div>
            <button type="button" onClick={exportAll} className="skbtn mt-4 flex w-full items-center justify-center gap-2 py-3 text-[16px]" style={{ background: '#7fd99a' }}>
              <Download className="h-5 w-5" /> Alle 4 Bilder sichern
            </button>
            <div className="hand mt-3 text-center text-[19px] leading-tight">Dann schick mir die 4 Bilder im Chat – ich baue sie in ihr Türchen ein. Antippen oben = Bild neu machen.</div>
          </>
        )}
      </div>
    </div>
  )
}
