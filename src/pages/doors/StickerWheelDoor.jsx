import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { sfx, unlockAudio } from './sfx'
import { playSound, unlockSounds } from './sounds'
import { isTestMode } from '../../lib/time'

/**
 * Türchen: Sticker-Riesenrad – 7 Lose, 7 WhatsApp-Sticker (garantiert der Reihe nach).
 */
const STICKERS = [1, 2, 3, 4, 5, 6, 7].map((n) => `./media/stickers/s${n}.png`)
const TOTAL = STICKERS.length
const N = 20
const STEP = 360 / N
const COLORS = ['#ff8fab', '#ffc46b', '#8fd3ff', '#b69cff', '#7fe0b0', '#ff9f7a', '#f7e36b', '#9bb8ff', '#ffa6d8', '#6fd6d0']
const KEY = isTestMode ? 'sticker-wheel-test' : 'sticker-wheel-v1'

function loadWon() {
  try {
    const st = isTestMode ? sessionStorage : localStorage
    return Math.min(TOTAL, Math.max(0, parseInt(st.getItem(KEY) || '0', 10) || 0))
  } catch {
    return 0
  }
}
function saveWon(n) {
  try {
    const st = isTestMode ? sessionStorage : localStorage
    st.setItem(KEY, String(n))
  } catch {
    /* egal */
  }
}

async function getBlob(src) {
  const r = await fetch(src)
  return r.blob()
}

// ───────────────────────── Riesenrad (SVG) ─────────────────────────
const CX = 200
const CY = 196
const R = 150

function FerrisWheel({ angleRef, gondolaRefs, wheelRef, highlight }) {
  return (
    <svg viewBox="0 0 400 420" className="block w-full select-none" aria-hidden="true">
      <defs>
        <radialGradient id="fw-hub" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="1" stopColor="#f2a541" />
        </radialGradient>
        <linearGradient id="fw-leg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7b8de0" />
          <stop offset="1" stopColor="#4a5bb0" />
        </linearGradient>
      </defs>
      {/* Stützen */}
      <path d={`M${CX} ${CY} L95 400 M${CX} ${CY} L305 400`} stroke="url(#fw-leg)" strokeWidth="14" strokeLinecap="round" />
      <path d="M128 330 L272 330 M150 268 L250 268" stroke="#5a6bc0" strokeWidth="6" strokeLinecap="round" />
      {/* Einstiegsplattform */}
      <rect x="150" y="372" width="100" height="16" rx="6" fill="#ffd27a" stroke="#2b2d42" strokeWidth="2.4" />
      <rect x="60" y="398" width="280" height="14" rx="7" fill="#e3b3c1" stroke="#2b2d42" strokeWidth="2.4" />
      {/* Drehendes Rad */}
      <g ref={wheelRef}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#2b2d42" strokeWidth="9" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#ff8fab" strokeWidth="5" />
        <circle cx={CX} cy={CY} r={R - 26} fill="none" stroke="#8fd3ff" strokeWidth="3" />
        {Array.from({ length: N }).map((_, i) => {
          const a = (i * STEP * Math.PI) / 180
          return (
            <g key={i}>
              <line x1={CX} y1={CY} x2={CX + R * Math.cos(a)} y2={CY + R * Math.sin(a)} stroke="#c9b6ff" strokeWidth="2.4" />
              <circle cx={CX + (R + 1) * Math.cos(a + (STEP / 2) * (Math.PI / 180))} cy={CY + (R + 1) * Math.sin(a + (STEP / 2) * (Math.PI / 180))} r="3.4" className="fw-bulb" style={{ animationDelay: `${(i % 4) * 0.25}s` }} />
            </g>
          )
        })}
      </g>
      {/* Gondeln – hängen immer nach unten */}
      {Array.from({ length: N }).map((_, i) => (
        <g key={i} ref={(el) => (gondolaRefs.current[i] = el)}>
          <line x1="0" y1="0" x2="0" y2="9" stroke="#2b2d42" strokeWidth="2" />
          <g className={highlight === i ? 'fw-win' : undefined}>
            <rect x="-13" y="8" width="26" height="22" rx="7" fill={COLORS[i % COLORS.length]} stroke="#2b2d42" strokeWidth="2.2" />
            <rect x="-13" y="8" width="26" height="7" rx="3.5" fill="#fff" opacity="0.55" />
            <text x="0" y="26.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2b2d42" fontFamily="system-ui, sans-serif">
              {i + 1}
            </text>
          </g>
          <circle cx="0" cy="0" r="3" fill="#2b2d42" />
        </g>
      ))}
      {/* Nabe */}
      <circle cx={CX} cy={CY} r="22" fill="url(#fw-hub)" stroke="#2b2d42" strokeWidth="3" />
      <text x={CX} y={CY + 6} textAnchor="middle" fontSize="18">⭐</text>
      {/* Pfeil an der Einstiegsplattform */}
      <path d={`M${CX} 366 l-9 -12 h18 z`} fill="#ff5d73" stroke="#2b2d42" strokeWidth="2" />
    </svg>
  )
}

// ───────────────────────── Haupt-Komponente ─────────────────────────
export default function StickerWheelDoor({ door }) {
  const music = useMusic()
  const [phase, setPhase] = useState(() => (loadWon() > 0 ? 'wheel' : 'door'))
  const [won, setWon] = useState(loadWon)
  const [spinning, setSpinning] = useState(false)
  const [highlight, setHighlight] = useState(null)
  const [popup, setPopup] = useState(null) // Index des gezeigten Stickers
  const [isNew, setIsNew] = useState(false)
  const [toast, setToast] = useState('')
  const angleRef = useRef(-90)
  const wheelRef = useRef(null)
  const gondolaRefs = useRef([])
  const rafRef = useRef(0)
  const idleRef = useRef(0)
  const spinningRef = useRef(false)

  const place = useCallback((theta) => {
    if (wheelRef.current) wheelRef.current.setAttribute('transform', `rotate(${theta + 90} ${CX} ${CY})`)
    for (let i = 0; i < N; i++) {
      const el = gondolaRefs.current[i]
      if (!el) continue
      const a = ((theta + i * STEP) * Math.PI) / 180
      el.setAttribute('transform', `translate(${CX + R * Math.cos(a)} ${CY + R * Math.sin(a)})`)
    }
  }, [])

  // Startposition + sanftes Leerlauf-Drehen
  useEffect(() => {
    if (phase !== 'wheel') return undefined
    place(angleRef.current)
    let last = performance.now()
    const idle = (t) => {
      const dt = t - last
      last = t
      if (!spinningRef.current) {
        angleRef.current += dt * 0.006
        place(angleRef.current)
      }
      idleRef.current = requestAnimationFrame(idle)
    }
    idleRef.current = requestAnimationFrame(idle)
    return () => cancelAnimationFrame(idleRef.current)
  }, [phase, place])
  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const openDoor = () => {
    unlockAudio()
    unlockSounds()
    music.play()
    playSound('creak')
    sfx.magic()
    navigator.vibrate?.(40)
    setPhase('opening')
    setTimeout(() => {
      confetti({ particleCount: 140, spread: 100, origin: { y: 0.4 }, colors: COLORS })
      sfx.sparkle()
    }, 450)
    setTimeout(() => setPhase('wheel'), 1300)
  }

  const spin = () => {
    if (spinning || won >= TOTAL) return
    unlockAudio()
    unlockSounds()
    setSpinning(true)
    spinningRef.current = true
    setHighlight(null)
    playSound('whoosh')
    navigator.vibrate?.(30)

    const target = Math.floor(Math.random() * N)
    const start = angleRef.current
    // Ziel: Gondel `target` unten (90°)
    let end = 90 - target * STEP
    end += Math.ceil((start + 360 * 5 - end) / 360) * 360
    const dur = 5200 + Math.random() * 900
    const t0 = performance.now()
    let lastSlot = Math.floor(start / STEP)
    const ease = (x) => 1 - Math.pow(1 - x, 4)

    const frame = (t) => {
      const x = Math.min(1, (t - t0) / dur)
      const th = start + (end - start) * ease(x)
      angleRef.current = th
      place(th)
      const slot = Math.floor(th / STEP)
      if (slot !== lastSlot) {
        lastSlot = slot
        sfx.click()
        if (x > 0.6) navigator.vibrate?.(8)
      }
      if (x < 1) {
        rafRef.current = requestAnimationFrame(frame)
      } else {
        finish(target)
      }
    }
    rafRef.current = requestAnimationFrame(frame)
  }

  const finish = (target) => {
    setHighlight(target)
    sfx.success()
    navigator.vibrate?.([60, 40, 120])
    setTimeout(() => {
      const idx = won
      const next = won + 1
      setWon(next)
      saveWon(next)
      setIsNew(true)
      setPopup(idx)
      playSound('sparkle')
      playSound('star')
      const burst = (o) => confetti({ particleCount: 120, spread: 120, startVelocity: 38, origin: o, colors: COLORS, zIndex: 9999 })
      burst({ x: 0.5, y: 0.35 })
      setTimeout(() => burst({ x: 0.2, y: 0.5 }), 250)
      setTimeout(() => burst({ x: 0.8, y: 0.5 }), 450)
      setSpinning(false)
      spinningRef.current = false
    }, 900)
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  const save = async (i) => {
    sfx.pop()
    const src = STICKERS[i]
    const name = `Sticker-${i + 1}.png`
    try {
      const blob = await getBlob(src)
      const file = new File([blob], name, { type: 'image/png' })
      if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) {
        await navigator.share({ files: [file] })
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      showToast('Sticker gespeichert ✅')
    } catch (e) {
      if (e && e.name === 'AbortError') return
      showToast('Halte den Sticker gedrückt → „In Fotos sichern“')
    }
  }

  const copy = async (i) => {
    sfx.pop()
    try {
      if (!navigator.clipboard || !window.ClipboardItem) throw new Error('no clipboard')
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': getBlob(STICKERS[i]) })])
      showToast('Kopiert! In WhatsApp einfach einfügen 📋')
    } catch {
      showToast('Kopieren klappt hier nicht – halte den Sticker gedrückt → „Kopieren“')
    }
  }

  const resetTest = () => {
    saveWon(0)
    setWon(0)
    setHighlight(null)
    setPopup(null)
  }

  const left = TOTAL - won

  return (
    <DoorLayout door={door}>
      <style>{`
        .fw-bulb { fill: #fff3b0; animation: fwBulb 1s ease-in-out infinite; }
        @keyframes fwBulb { 0%,100% { fill: #fff3b0; opacity: 1 } 50% { fill: #ff8fab; opacity: .55 } }
        .fw-win { animation: fwWin .5s ease-in-out infinite alternate; transform-origin: 0 19px; }
        @keyframes fwWin { from { transform: scale(1.15); filter: drop-shadow(0 0 0 #ffd27a) } to { transform: scale(1.45); filter: drop-shadow(0 0 6px #ffd27a) } }
        .sw-shine { position: absolute; inset: 0; background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.75) 45%, transparent 60%); background-size: 250% 100%; animation: swShine 2.2s ease-in-out infinite; mix-blend-mode: overlay; pointer-events: none; }
        @keyframes swShine { from { background-position: 150% 0 } to { background-position: -100% 0 } }
        .sw-stripes { background: repeating-linear-gradient(90deg, #ff8fab 0 22px, #fff 22px 44px); }
      `}</style>

      <div className="mx-auto w-full max-w-[440px]">
        <AnimatePresence mode="wait">
          {(phase === 'door' || phase === 'opening') && (
            <motion.div key="door" exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.35 }} className="relative mx-auto mt-2 w-[300px]">
              {/* Zelt-Dach */}
              <div className="sw-stripes relative h-[54px] rounded-t-[40px] border-[2.4px] border-ink shadow-[3px_4px_0_rgb(var(--ink-rgb))]" />
              <div className="relative h-[360px] overflow-hidden rounded-b-[22px] border-[2.4px] border-t-0 border-ink bg-[radial-gradient(circle_at_50%_40%,#fff6d8,#ffd27a)] shadow-[3px_4px_0_rgb(var(--ink-rgb))]" style={{ perspective: 900 }}>
                {/* Dahinter: Riesenrad-Silhouette */}
                <div className="absolute inset-0 flex items-center justify-center text-[120px]">🎡</div>
                {['left', 'right'].map((side) => (
                  <motion.div
                    key={side}
                    className="absolute top-0 flex h-full w-1/2 flex-col items-center justify-center border-ink bg-[linear-gradient(160deg,#b69cff,#7b8de0)]"
                    style={{ [side]: 0, transformOrigin: side === 'left' ? 'left center' : 'right center', borderRightWidth: side === 'left' ? 1.2 : 0, borderLeftWidth: side === 'right' ? 1.2 : 0 }}
                    animate={phase === 'opening' ? { rotateY: side === 'left' ? -112 : 112 } : { rotateY: 0 }}
                    transition={{ type: 'spring', stiffness: 60, damping: 11 }}
                  >
                    <div className="absolute inset-3 rounded-[14px] border-2 border-white/40" />
                    <div className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 border-ink bg-[#ffd27a] ${side === 'left' ? 'right-3' : 'left-3'}`} />
                  </motion.div>
                ))}
                {phase === 'door' && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div className="rounded-full border-[2.4px] border-ink bg-white px-5 py-1 font-hand text-[44px] font-bold leading-none text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))]" animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 2.2, repeat: Infinity }}>
                      {door.day}
                    </motion.div>
                    {[...Array(9)].map((_, k) => (
                      <motion.span key={k} className="absolute text-[18px]" style={{ left: `${10 + ((k * 37) % 80)}%`, top: `${12 + ((k * 23) % 76)}%` }} animate={{ opacity: [0, 1, 0], scale: [0.4, 1.2, 0.4] }} transition={{ duration: 1.6, repeat: Infinity, delay: k * 0.22 }}>
                        ✨
                      </motion.span>
                    ))}
                  </div>
                )}
              </div>
              {phase === 'door' && (
                <motion.button type="button" onClick={openDoor} whileTap={{ scale: 0.94 }} animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.3, repeat: Infinity }} className="btn-accent mt-5 w-full">
                  Türchen öffnen! 🚪✨
                </motion.button>
              )}
            </motion.div>
          )}

          {phase === 'wheel' && (
            <motion.div key="wheel" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 16 }}>
              <div className="text-center">
                <div className="font-hand text-[36px] font-bold leading-none text-ink">Sticker-Riesenrad</div>
                <div className="mt-1 text-[14px] font-bold text-ink/70">Jedes Los = ein neuer WhatsApp-Sticker 💌</div>
              </div>

              <div className="relative mt-2 overflow-hidden rounded-[26px] border-[2.4px] border-ink bg-[linear-gradient(180deg,#cfe6ff_0%,#ffe3ef_70%,#fff3d6_100%)] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                <div className="sw-stripes h-3 w-full opacity-80" />
                <FerrisWheel angleRef={angleRef} gondolaRefs={gondolaRefs} wheelRef={wheelRef} highlight={highlight} />
              </div>

              <div className="mt-3 flex items-center justify-center gap-2">
                <div className="flex items-center gap-1 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-[16px] font-extrabold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                  <span>🎟️</span>
                  <motion.span key={left} initial={{ scale: 1.8, color: '#ff5d73' }} animate={{ scale: 1, color: '#2b2d42' }}>
                    {left}
                  </motion.span>
                  <span>{left === 1 ? 'Los übrig' : 'Lose übrig'}</span>
                </div>
              </div>

              {left > 0 ? (
                <motion.button
                  type="button"
                  onClick={spin}
                  disabled={spinning}
                  whileTap={{ scale: 0.94 }}
                  animate={spinning ? { scale: 1 } : { scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.1, repeat: spinning ? 0 : Infinity }}
                  className="btn-accent mt-3 w-full whitespace-nowrap !text-[22px] disabled:opacity-60"
                >
                  {spinning ? 'Es dreht sich … 🎡' : 'RIESENRAD DREHEN 🎡✨'}
                </motion.button>
              ) : (
                <div className="mt-3 rounded-[18px] border-2 border-ink bg-white p-3 text-center font-hand text-[26px] font-bold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))]">
                  Alle 7 Sticker gewonnen! 🏆
                </div>
              )}

              {/* Album */}
              <div className="mt-6 rounded-[22px] border-[2.4px] border-ink bg-white/85 p-4 shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                <div className="font-hand text-[28px] font-bold leading-none text-ink">Deine Sticker-Sammlung</div>
                <div className="mt-1 text-[12px] font-semibold text-ink/60">{won} von {TOTAL} · antippen zum Speichern</div>
                <div className="mt-3 grid grid-cols-4 gap-2.5">
                  {STICKERS.map((src, i) => {
                    const has = i < won
                    return (
                      <button
                        key={src}
                        type="button"
                        disabled={!has}
                        onClick={() => {
                          sfx.pop()
                          setIsNew(false)
                          setPopup(i)
                        }}
                        className={`relative aspect-square overflow-hidden rounded-[14px] border-2 ${has ? 'border-ink bg-[#fff6d8]' : 'border-dashed border-ink/30 bg-ink/5'}`}
                      >
                        {has ? (
                          <motion.img src={src} alt={`Sticker ${i + 1}`} className="h-full w-full object-contain p-1" initial={{ scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} />
                        ) : (
                          <span className="font-hand text-[30px] font-bold text-ink/30">?</span>
                        )}
                        <span className="absolute bottom-0.5 right-1 text-[10px] font-extrabold text-ink/50">{i + 1}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {isTestMode && (
                <button type="button" onClick={resetTest} className="mx-auto mt-4 block text-[12px] font-bold text-ink/50 underline">
                  (Test) Lose zurücksetzen
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Gewinn-Popup */}
      <AnimatePresence>
        {popup !== null && (
          <motion.div key="pop" className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(30,25,60,0.6)] p-4 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPopup(null)}>
            <motion.div
              className="relative w-full max-w-[360px] rounded-[26px] border-[2.4px] border-ink bg-[linear-gradient(180deg,#fff6d8,#ffe3ef)] p-5 text-center shadow-[4px_5px_0_rgb(var(--ink-rgb))]"
              initial={{ scale: 0.5, y: 60, rotate: -6 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 15 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" onClick={() => setPopup(null)} className="absolute right-3 top-2 text-[26px] font-bold text-ink/50" aria-label="Schließen">
                ×
              </button>
              <div className="font-hand text-[32px] font-bold leading-tight text-ink">{isNew ? `Du hast Sticker #${popup + 1} gewonnen! 🎉` : `Sticker #${popup + 1}`}</div>
              <motion.div className="relative mx-auto mt-3 w-[230px]" animate={{ rotate: [-3, 3, -3], y: [0, -6, 0] }} transition={{ duration: 2.6, repeat: Infinity }}>
                <img src={STICKERS[popup]} alt={`Sticker ${popup + 1}`} className="block w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]" />
                <div className="sw-shine" style={{ WebkitMaskImage: `url(${STICKERS[popup]})`, maskImage: `url(${STICKERS[popup]})`, WebkitMaskSize: 'contain', maskSize: 'contain' }} />
              </motion.div>
              <button type="button" onClick={() => save(popup)} className="btn-accent mt-4 w-full !text-[21px]">
                Für WhatsApp speichern 📥
              </button>
              <button type="button" onClick={() => copy(popup)} className="mt-2.5 w-full rounded-[16px] border-2 border-ink bg-white py-2 text-[16px] font-extrabold text-ink shadow-[2px_3px_0_rgb(var(--ink-rgb))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
                In Zwischenablage kopieren 📋
              </button>
              <p className="mt-3 text-[12.5px] font-semibold leading-snug text-ink/70">
                Tipp: In WhatsApp auf das Sticker-Symbol → ➕ „Sticker erstellen“ → Bild auswählen – fertig ist dein Sticker! 💬
              </p>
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
