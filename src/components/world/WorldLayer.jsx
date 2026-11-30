import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Building2, ChevronDown, ChevronUp, House, Palette, Search } from 'lucide-react'
import HomeScene from './scenes/HomeScene'
import NewYorkScene from './scenes/NewYorkScene'
import Door from './Door'
import Snow from './Snow'
import Santa from './Santa'
import FrontDoors from './FrontDoors'
import { HiddenHearts, Hotspots } from './Surprises'
import { HEARTS_DONE_MESSAGE, HIDDEN_HEARTS } from './surprises'
import { celebrate } from '../../lib/confetti'
import { SLOTS, VIEW_H, VIEW_W, WORLDS } from './slots'
import LetterIntro from '../ui/LetterIntro'
import MusicPill from '../ui/MusicPill'
import { THEMES, useApp } from '../../context/AppContext'
import { useMusic } from '../../context/MusicContext'
import { DOORS, getDoor } from '../../lib/doors'
import { useNow } from '../../lib/useNow'
import { daysUntilDoor, formatToday, getCountdown, getDecemberDay, isDoorUnlocked, isPreview } from '../../lib/time'
import { load, save } from '../../lib/storage'

const SCENES = { home: HomeScene, newyork: NewYorkScene }
const DOCK_ICONS = { home: House, newyork: Building2 }
const HUD_TOP = 112
const DOCK_PAD = 78 // Platz für das Dock unten

export default function WorldLayer({ active }) {
  const navigate = useNavigate()
  const app = useApp()
  const music = useMusic()
  const now = useNow(30000)
  const [world, setWorld] = useState(() => {
    const w = load('world', 0)
    return w >= 0 && w < WORLDS.length ? w : 0
  })
  const [opening, setOpening] = useState(null)
  const [wobble, setWobble] = useState({})
  const [highlight, setHighlight] = useState(null)
  const [size, setSize] = useState({ w: 0, h: 0, scale: 1 })
  const stage = useRef(null)
  const track = useAnimationControls()
  const doorRefs = useRef({})
  const dragging = useRef(false)
  const wobbleTimers = useRef({})
  const placed = useRef(0)

  useEffect(() => save('world', world), [world])
  useEffect(() => {
    if (active) setOpening(null)
  }, [active])

  // Szene so skalieren, dass sie zwischen Top-Leiste und Dock passt
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      const scale = Math.min(W / VIEW_W, (H - DOCK_PAD) / VIEW_H)
      setSize({ w: W, h: H, scale })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Erste Messung / Drehen: sofort an die richtige Stelle, Weltwechsel: weich gleiten
  useEffect(() => {
    if (!size.h) return
    if (placed.current !== size.h) {
      placed.current = size.h
      track.set({ y: -world * size.h })
    } else {
      track.start({ y: -world * size.h, transition: { type: 'spring', stiffness: 220, damping: 30 } })
    }
  }, [world, size.h, track])

  const goWorld = (i) => setWorld(Math.max(0, Math.min(WORLDS.length - 1, i)))

  const doorState = useCallback(
    (day) => {
      if (!isDoorUnlocked(day, now)) return 'locked'
      return app.opened.includes(day) ? 'opened' : 'available'
    },
    [app.opened, now],
  )

  const onDoorClick = (day) => {
    if (!app.introDone || opening || dragging.current) return
    if (!isDoorUnlocked(day)) {
      clearTimeout(wobbleTimers.current[day])
      setWobble((w) => ({ ...w, [day]: 0 }))
      requestAnimationFrame(() => setWobble((w) => ({ ...w, [day]: Date.now() })))
      wobbleTimers.current[day] = setTimeout(() => setWobble((w) => ({ ...w, [day]: 0 })), 700)
      const n = daysUntilDoor(day)
      app.showToast(`Geduld! 🔒 Noch ${n} ${n === 1 ? 'Tag' : 'Tage'} bis zu Türchen ${day}`)
      return
    }
    setOpening(day)
    const el = doorRefs.current[day]
    if (el) {
      const r = el.getBoundingClientRect()
      confetti({
        particleCount: 36,
        spread: 70,
        startVelocity: 22,
        scalar: 0.7,
        ticks: 90,
        origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
        colors: ['#efb9ca', '#d6668a', '#ffffff', '#3557b4', '#c9d8f2'],
        zIndex: 9999,
        disableForReducedMotion: true,
      })
    }
    setTimeout(() => navigate(`/tag/${day}`), 950)
  }

  const findDoor = () => {
    const dDay = getDecemberDay()
    let day
    if (isPreview || dDay > 24) day = DOORS.find((d) => !app.opened.includes(d.day))?.day ?? 24
    else day = Math.max(1, dDay)
    const door = getDoor(day)
    if (!door) return
    const idx = WORLDS.findIndex((w) => w.id === door.locationId)
    goWorld(idx)
    setHighlight(null)
    setTimeout(() => setHighlight(day), 450)
    setTimeout(() => setHighlight((h) => (h === day ? null : h)), 5450)
    if (!isDoorUnlocked(day)) {
      const n = daysUntilDoor(day)
      app.showToast(`Türchen ${day} öffnet sich in ${n} ${n === 1 ? 'Tag' : 'Tagen'} ✨`)
    }
  }

  // ---------- Zoomen, Ziehen & Wischen (eine Gestensteuerung) ----------
  const [zoom, setZoom] = useState({ s: 1, x: 0, y: 0 })
  const [gesturing, setGesturing] = useState(false)
  const g = useRef({ pts: new Map(), mode: null, lastTap: 0 })
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom
  useEffect(() => setZoom({ s: 1, x: 0, y: 0 }), [world])

  const clampZoom = (z) => {
    const s = Math.min(3, Math.max(1, z.s))
    const mx = ((s - 1) * sceneW) / 2
    const my = ((s - 1) * sceneH) / 2
    return { s, x: Math.min(mx, Math.max(-mx, z.x)), y: Math.min(my, Math.max(-my, z.y)) }
  }
  const sceneCenter = () => {
    const r = stage.current.getBoundingClientRect()
    return { cx: r.left + r.width / 2, cy: r.top + r.height - DOCK_PAD - sceneH / 2 }
  }

  const gesture = {
    down: (e) => {
      if (!app.introDone) return
      const st = g.current
      st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (st.pts.size === 1) {
        st.start = { x: e.clientX, y: e.clientY, t: performance.now() }
        st.startZoom = zoomRef.current
        st.mode = 'pending'
      } else if (st.pts.size === 2) {
        const [a, b] = [...st.pts.values()]
        st.mode = 'pinch'
        st.d0 = Math.hypot(a.x - b.x, a.y - b.y)
        st.mid0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        st.startZoom = zoomRef.current
        dragging.current = true
        setGesturing(true)
      }
    },
    move: (e) => {
      const st = g.current
      if (!st.pts.has(e.pointerId)) return
      st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (st.mode === 'pinch' && st.pts.size >= 2) {
        const [a, b] = [...st.pts.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        const z0 = st.startZoom
        const s = Math.min(3, Math.max(1, (z0.s * d) / st.d0))
        const { cx, cy } = sceneCenter()
        const px = st.mid0.x - cx - z0.x
        const py = st.mid0.y - cy - z0.y
        setZoom(clampZoom({ s, x: z0.x + px * (1 - s / z0.s) + (mid.x - st.mid0.x), y: z0.y + py * (1 - s / z0.s) + (mid.y - st.mid0.y) }))
        return
      }
      if (st.pts.size !== 1) return
      const dx = e.clientX - st.start.x
      const dy = e.clientY - st.start.y
      if (st.mode === 'pending' && Math.hypot(dx, dy) > 8) {
        st.mode = zoomRef.current.s > 1.02 ? 'pan' : Math.abs(dy) > Math.abs(dx) ? 'swipe' : 'none'
        if (st.mode !== 'none') {
          dragging.current = true
          setGesturing(true)
        }
      }
      if (st.mode === 'pan') setZoom(clampZoom({ ...st.startZoom, x: st.startZoom.x + dx, y: st.startZoom.y + dy }))
      if (st.mode === 'swipe') {
        const edge = (world === 0 && dy > 0) || (world === WORLDS.length - 1 && dy < 0)
        track.set({ y: -world * size.h + dy * (edge ? 0.25 : 1) })
      }
    },
    up: (e) => {
      const st = g.current
      if (!st.pts.has(e.pointerId)) return
      st.pts.delete(e.pointerId)
      if (st.mode === 'swipe' && st.pts.size === 0) {
        const dy = e.clientY - st.start.y
        const v = dy / Math.max(1, performance.now() - st.start.t)
        if (dy < -size.h * 0.12 || v < -0.5) goWorld(world + 1)
        else if (dy > size.h * 0.12 || v > 0.5) goWorld(world - 1)
        track.start({ y: -Math.max(0, Math.min(WORLDS.length - 1, world + (dy < -size.h * 0.12 || v < -0.5 ? 1 : dy > size.h * 0.12 || v > 0.5 ? -1 : 0))) * size.h })
      }
      if (st.mode === 'pending' && st.pts.size === 0) {
        // Doppeltippen = hinein-/herauszoomen
        const now = performance.now()
        if (now - st.lastTap < 300) {
          const { cx, cy } = sceneCenter()
          const nz = zoomRef.current.s > 1.05 ? { s: 1, x: 0, y: 0 } : clampZoom({ s: 2.2, x: -(e.clientX - cx) * 1.2, y: -(e.clientY - cy) * 1.2 })
          zoomRef.current = nz
          setZoom(nz)
          st.lastTap = 0
        } else st.lastTap = now
      }
      if (st.pts.size === 0) {
        if (zoomRef.current.s < 1.04) setZoom({ s: 1, x: 0, y: 0 })
        st.mode = null
        setGesturing(false)
        setTimeout(() => (dragging.current = false), 60)
      } else if (st.pts.size === 1 && st.mode === 'pinch') {
        const [p] = [...st.pts.values()]
        st.start = { x: p.x, y: p.y, t: performance.now() }
        st.startZoom = zoomRef.current
        st.mode = 'pan'
      }
    },
    wheel: (e) => {
      if (!app.introDone) return
      if (e.ctrlKey || zoomRef.current.s > 1) {
        setZoom((z) => clampZoom({ ...z, s: z.s * (e.deltaY < 0 ? 1.1 : 0.9) }))
      } else if (Math.abs(e.deltaY) > 30 && !g.current.wheelLock) {
        g.current.wheelLock = true
        goWorld(world + (e.deltaY > 0 ? 1 : -1))
        setTimeout(() => (g.current.wheelLock = false), 700)
      }
    },
  }

  // ---------- Versteckte Herzen ----------
  const [hearts, setHearts] = useState(() => load('hearts', []))
  const findHeart = (id) => {
    setHearts((h) => {
      if (h.includes(id)) return h
      const next = [...h, id]
      save('hearts', next)
      if (next.length === HIDDEN_HEARTS.length) {
        app.showToast(HEARTS_DONE_MESSAGE)
        celebrate()
      } else app.showToast(`Verstecktes Herz gefunden ♥ ${next.length} / ${HIDDEN_HEARTS.length}`)
      return next
    })
  }

  const cd = getCountdown(now)
  const themeName = THEMES.find((t) => t.id === app.theme)?.name
  const sceneW = VIEW_W * size.scale
  const sceneH = VIEW_H * size.scale

  return (
    <div className="world-root fixed inset-0" style={{ visibility: active ? 'visible' : 'hidden' }} aria-hidden={!active}>
      {/* Bühne mit den 3 Welten */}
      <div
        ref={stage}
        className="absolute inset-x-0 bottom-0 overflow-hidden"
        style={{ top: `calc(env(safe-area-inset-top) + var(--banner-h) + ${HUD_TOP}px)`, touchAction: 'none' }}
        onPointerDown={gesture.down}
        onPointerMove={gesture.move}
        onPointerUp={gesture.up}
        onPointerCancel={gesture.up}
        onWheel={gesture.wheel}
      >
        <motion.div className="flex flex-col w-full" style={{ height: size.h * WORLDS.length || '200%' }} animate={track}>
          {WORLDS.map((w, wi) => {
            const Scene = SCENES[w.id]
            return (
              <div key={w.id} className="relative w-full shrink-0 overflow-hidden" style={{ height: size.h || '100vh' }}>
                <div className={`world-ground ground-${w.id}`} style={{ height: (VIEW_H - 628) * size.scale + DOCK_PAD }} />
                <div className="absolute left-1/2 -translate-x-1/2" style={{ width: sceneW, height: sceneH, bottom: DOCK_PAD }}>
                  <div
                    className={`zoom-layer ${gesturing ? '' : 'is-smooth'}`}
                    style={{ transform: world === wi ? `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})` : 'none' }}
                  >
                  <Scene />
                  {DOORS.filter((d) => d.locationId === w.id).map((d) => (
                    <Door
                      key={d.day}
                      ref={(el) => (doorRefs.current[d.day] = el)}
                      day={d.day}
                      slot={SLOTS[w.id][d.slot]}
                      state={doorState(d.day)}
                      opening={opening === d.day}
                      wobble={!!wobble[d.day]}
                      highlight={highlight === d.day && world === wi}
                      onClick={() => onDoorClick(d.day)}
                    />
                  ))}
                  {w.id === 'home' && <FrontDoors open={app.introDone} />}
                  {app.introDone && <Hotspots world={w.id} onMessage={app.showToast} isDragging={() => dragging.current} />}
                  {app.introDone && <HiddenHearts world={w.id} found={hearts} onFind={findHeart} isDragging={() => dragging.current} />}
                  </div>
                </div>
              </div>
            )
          })}
        </motion.div>
      </div>

      {/* Himmel-Effekte */}
      <div className="pointer-events-none absolute inset-0">
        <Snow active={active} />
      </div>
      {app.introDone && active && <Santa onTap={() => app.showToast('Ho ho ho! 🎅 Santa hat schon was für dich im Sack …')} />}

      <AnimatePresence>{active && !app.introDone && <LetterIntro onAccept={() => music.play()} onDone={() => app.setIntroDone(true)} />}</AnimatePresence>

      <AnimatePresence>
        {active && app.introDone && (
          <motion.div key="hud" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="pointer-events-none absolute inset-0 z-30">
            {/* Top-Leiste */}
            <div className="pointer-events-auto absolute inset-x-0 top-0 px-3 pt-[calc(env(safe-area-inset-top)+var(--banner-h)+10px)]">
              <div className="paper-card flex items-center gap-2 px-3 py-2">
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="hand text-[20px] leading-none truncate">{formatToday(now)}</div>
                  <div className="text-[11px] font-semibold opacity-70 truncate mt-0.5">
                    {cd.done ? 'Heute fliege ich zu dir ✈' : `Noch ${cd.days} ${cd.days === 1 ? 'Tag' : 'Tage'} bis wir uns sehen ✈`}
                  </div>
                </div>
                <button type="button" onClick={findDoor} className="chip-accent">
                  <Search className="w-3.5 h-3.5" strokeWidth={2.6} /> Türchen finden
                </button>
                <button type="button" onClick={app.cycleTheme} className="paper-icon-btn" aria-label={`Farbwelt wechseln (aktuell: ${themeName})`}>
                  <Palette className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <AnimatePresence mode="wait">
                  <motion.div key={world} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="paper-pill hand text-[17px]">
                    {WORLDS[world].title} <span className="text-[14px] opacity-70">♥ {hearts.length}/{HIDDEN_HEARTS.length}</span>
                  </motion.div>
                </AnimatePresence>
                <MusicPill paper />
              </div>
            </div>

            {/* Wisch-Hinweis */}
            {world === 0 && (
            <button
              type="button"
              onClick={() => goWorld(world === 0 ? 1 : 0)}
              className="swipe-hint pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-[calc(env(safe-area-inset-bottom)+86px)]"
            >
              {world === 0 ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              {world === 0 ? 'nach unten wischen · New York' : 'nach oben wischen · Angelinas Haus'}
            </button>
            )}

            {/* Dock */}
            <div className="pointer-events-auto absolute inset-x-0 bottom-0 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)]">
              <div className="paper-card mx-auto grid max-w-md grid-cols-2 gap-1 p-1.5">
                {WORLDS.map((w, i) => {
                  const Icon = DOCK_ICONS[w.id]
                  const sel = world === i
                  const openCount = DOORS.filter((d) => d.locationId === w.id && doorState(d.day) === 'available').length
                  return (
                    <button key={w.id} type="button" onClick={() => goWorld(i)} className={`dock-btn ${sel ? 'is-active' : ''}`}>
                      <span className="relative">
                        <Icon className="w-5 h-5" strokeWidth={2.2} />
                        {openCount > 0 && <span className="dock-badge">{openCount}</span>}
                      </span>
                      <span className="text-[11px] font-bold truncate max-w-full px-1">{w.title}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
