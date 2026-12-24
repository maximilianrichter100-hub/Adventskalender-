import { isFinaleDone } from '../../lib/finale'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { BookOpen, Building2, ChevronDown, ChevronUp, House, Minus, Plus, Search } from 'lucide-react'
import HomeScene from './scenes/HomeScene'
import NewYorkScene from './scenes/NewYorkScene'
import Door from './Door'
import Snow from './Snow'
import Santa from './Santa'
import FrontDoors from './FrontDoors'
import BigDoorOpen from './BigDoorOpen'
import VlogOpen, { VLOG_OPEN_MS } from './VlogOpen'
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
import Countdown from '../ui/Countdown'
import { daysUntilDoor, formatToday, getCountdown, getDailyMessage, getDecemberDay, getNow, isDoorUnlocked, isPreview } from '../../lib/time'
import { config } from '../../config'
import { load, save } from '../../lib/storage'

const SCENES = { home: HomeScene, newyork: NewYorkScene }
const DOCK_ICONS = { home: House, newyork: Building2 }
const HUD_TOP = 112
const DOCK_PAD = 78 // Platz für das Dock unten

export default function WorldLayer({ active }) {
  const navigate = useNavigate()
  const app = useApp()
  const music = useMusic()
  // Ohne Start-Intro: Musik beim ersten Antippen in der Winterwelt starten (nur einmal, nicht nach dem Finale)
  useEffect(() => {
    let done = false
    const go = (e) => {
      if (done) return
      done = true
      window.removeEventListener('pointerdown', go, true)
      if (!/^#\/tag\//.test(window.location.hash) && !isFinaleDone()) music.play()
    }
    window.addEventListener('pointerdown', go, true)
    return () => window.removeEventListener('pointerdown', go, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const now = useNow(30000)
  const [world, setWorld] = useState(() => {
    const w = load('world', 0)
    return w >= 0 && w < WORLDS.length ? w : 0
  })
  const [opening, setOpening] = useState(null)
  const [revealing, setRevealing] = useState(false)
  const [taps, setTaps] = useState([])
  const [greeting, setGreeting] = useState(false)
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
    if (!app.introDone) return
    setRevealing(true)
    const t = setTimeout(() => setRevealing(false), 4500)
    // Nach dem Aufklappen automatisch das heutige Türchen zeigen (einmal pro Sitzung)
    const t2 = setTimeout(() => {
      if (sessionStorage.getItem('shown-today')) return
      sessionStorage.setItem('shown-today', '1')
      findDoorRef.current?.()
    }, 4200)
    const today = getNow().toDateString()
    const t3 = setTimeout(() => {
      if (localStorage.getItem('nordpol.greeted') === today) return
      localStorage.setItem('nordpol.greeted', today)
      setGreeting(true)
      setTimeout(() => setGreeting(false), 9000)
    }, 6200)
    return () => {
      clearTimeout(t)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [app.introDone])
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
      if (n === 1) {
        const t = getNow()
        const mid = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)
        const mins = Math.max(1, Math.round((mid - t) / 60000))
        app.showToast(`Türchen ${day} geht morgen auf – noch ${Math.floor(mins / 60)} Std. ${mins % 60} Min. 🔒`)
      } else app.showToast(`Geduld! 🔒 Noch ${n} Tage bis Türchen ${day}`)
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
    setTimeout(() => navigate(`/tag/${day}`), getDoor(day)?.openFx === 'vlog' ? VLOG_OPEN_MS : 2300)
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

  // Kern der Gestensteuerung – wird von Touch (iPhone) und Maus gemeinsam genutzt
  const core = {
    start(id, x, y) {
      if (!app.introDone) return
      const st = g.current
      st.pts.set(id, { x, y })
      if (st.pts.size === 1) {
        st.start = { x, y, t: performance.now() }
        st.startZoom = zoomRef.current
        st.mode = 'pending'
      } else if (st.pts.size === 2) {
        const [a, b] = [...st.pts.values()]
        st.mode = 'pinch'
        st.d0 = Math.hypot(a.x - b.x, a.y - b.y) || 1
        st.mid0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        st.startZoom = zoomRef.current
        dragging.current = true
        setGesturing(true)
        track.set({ y: -world * size.h })
      }
    },
    move(id, x, y) {
      const st = g.current
      if (!st.pts.has(id)) return
      st.pts.set(id, { x, y })
      if (st.mode === 'pinch' && st.pts.size >= 2) {
        const [a, b] = [...st.pts.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        const z0 = st.startZoom
        const sc = Math.min(3, Math.max(1, (z0.s * d) / st.d0))
        const { cx, cy } = sceneCenter()
        const px = st.mid0.x - cx - z0.x
        const py = st.mid0.y - cy - z0.y
        const nz = clampZoom({ s: sc, x: z0.x + px * (1 - sc / z0.s) + (mid.x - st.mid0.x), y: z0.y + py * (1 - sc / z0.s) + (mid.y - st.mid0.y) })
        zoomRef.current = nz
        setZoom(nz)
        return
      }
      if (st.pts.size !== 1 || !st.start) return
      const dx = x - st.start.x
      const dy = y - st.start.y
      if (st.mode === 'pending' && Math.hypot(dx, dy) > 10) {
        st.mode = zoomRef.current.s > 1.02 ? 'pan' : Math.abs(dy) >= Math.abs(dx) * 0.8 ? 'swipe' : 'none'
        if (st.mode !== 'none') {
          dragging.current = true
          setGesturing(true)
        }
      }
      if (st.mode === 'pan') {
        const nz = clampZoom({ ...st.startZoom, x: st.startZoom.x + dx, y: st.startZoom.y + dy })
        zoomRef.current = nz
        setZoom(nz)
      }
      if (st.mode === 'swipe') {
        const edge = (world === 0 && dy > 0) || (world === WORLDS.length - 1 && dy < 0)
        track.set({ y: -world * size.h + dy * (edge ? 0.25 : 1) })
      }
    },
    end(id, x, y) {
      const st = g.current
      if (!st.pts.has(id)) return
      st.pts.delete(id)
      if (st.mode === 'swipe' && st.pts.size === 0) {
        const dy = y - st.start.y
        const v = dy / Math.max(1, performance.now() - st.start.t)
        const dir = dy < -size.h * 0.1 || v < -0.4 ? 1 : dy > size.h * 0.1 || v > 0.4 ? -1 : 0
        const target = Math.max(0, Math.min(WORLDS.length - 1, world + dir))
        if (target !== world) goWorld(target)
        else track.start({ y: -world * size.h, transition: { type: 'spring', stiffness: 260, damping: 30 } })
      }
      if (st.mode === 'pending' && st.pts.size === 0) {
        const now = performance.now()
        if (now - st.lastTap < 320 && Math.hypot(x - st.lastTapPos.x, y - st.lastTapPos.y) < 40) {
          const { cx, cy } = sceneCenter()
          const nz = zoomRef.current.s > 1.05 ? { s: 1, x: 0, y: 0 } : clampZoom({ s: 2.2, x: -(x - cx) * 1.2, y: -(y - cy) * 1.2 })
          zoomRef.current = nz
          setZoom(nz)
          st.lastTap = 0
        } else {
          st.lastTap = now
          st.lastTapPos = { x, y }
        }
      }
      if (st.pts.size === 0) {
        if (zoomRef.current.s < 1.04 && st.mode !== 'pending') setZoom((zz) => (zz.s < 1.04 ? { s: 1, x: 0, y: 0 } : zz))
        st.mode = null
        setGesturing(false)
        setTimeout(() => (dragging.current = false), 80)
      } else if (st.pts.size === 1 && st.mode === 'pinch') {
        const [p] = [...st.pts.values()]
        st.start = { x: p.x, y: p.y, t: performance.now() }
        st.startZoom = zoomRef.current
        st.mode = 'pan'
      }
    },
  }
  const coreRef = useRef(core)
  coreRef.current = core

  // iPhone: native Touch-Events (zuverlässiger als Pointer-Events), Scrollen/Seitenzoom unterdrücken
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const each = (e, fn) => {
      for (const t of e.changedTouches) coreRef.current[fn](t.identifier, t.clientX, t.clientY)
    }
    const ts = (e) => each(e, 'start')
    const tm = (e) => {
      e.preventDefault()
      each(e, 'move')
    }
    const te = (e) => each(e, 'end')
    el.addEventListener('touchstart', ts, { passive: true })
    el.addEventListener('touchmove', tm, { passive: false })
    el.addEventListener('touchend', te, { passive: true })
    el.addEventListener('touchcancel', te, { passive: true })
    const stopZoom = (e) => e.preventDefault()
    document.addEventListener('gesturestart', stopZoom)
    return () => {
      el.removeEventListener('touchstart', ts)
      el.removeEventListener('touchmove', tm)
      el.removeEventListener('touchend', te)
      el.removeEventListener('touchcancel', te)
      document.removeEventListener('gesturestart', stopZoom)
    }
  }, [])

  const zoomBy = (f) => {
    const nz = clampZoom({ ...zoomRef.current, s: zoomRef.current.s * f })
    zoomRef.current = nz.s < 1.04 ? { s: 1, x: 0, y: 0 } : nz
    setZoom(zoomRef.current)
  }

  const gesture = {
    down: (e) => e.pointerType === 'mouse' && core.start('m', e.clientX, e.clientY),
    move: (e) => e.pointerType === 'mouse' && core.move('m', e.clientX, e.clientY),
    up: (e) => e.pointerType === 'mouse' && core.end('m', e.clientX, e.clientY),
    wheel: (e) => {
      if (!app.introDone) return
      if (e.ctrlKey || zoomRef.current.s > 1) zoomBy(e.deltaY < 0 ? 1.1 : 0.9)
      else if (Math.abs(e.deltaY) > 30 && !g.current.wheelLock) {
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

  const findDoorRef = useRef(null)
  findDoorRef.current = findDoor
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
        onClick={(e) => {
          if (!app.introDone || dragging.current || e.target.closest('button')) return
          const id = Date.now()
          setTaps((t) => [...t.slice(-4), { id, x: e.clientX, y: e.clientY }])
          setTimeout(() => setTaps((t) => t.filter((p) => p.id !== id)), 900)
        }}
      >
        <motion.div className="flex flex-col w-full" style={{ height: size.h * WORLDS.length || '200%' }} animate={track}>
          {WORLDS.map((w, wi) => {
            const Scene = SCENES[w.id]
            return (
              <div key={w.id} className="relative w-full shrink-0 overflow-hidden" style={{ height: size.h || '100vh' }}>
                <div className={`world-ground ground-${w.id}`} style={{ height: (VIEW_H - 628) * size.scale + DOCK_PAD }} />
                <div className="absolute left-1/2 -translate-x-1/2" style={{ width: sceneW, height: sceneH, bottom: DOCK_PAD }}>
                  <div
                    className={`zoom-layer ${gesturing ? '' : 'is-smooth'} ${revealing && w.id === 'home' ? 'reveal' : ''}`}
                    style={{ transform: world === wi ? `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})` : 'none' }}
                  >
                  <Scene />
                  {DOORS.filter((d) => d.locationId === w.id).map((d, di) => (
                    <Door
                      key={d.day}
                      door={d}
                      index={di}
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

      {taps.map((t) => (
        <span key={t.id} className="tap-burst" style={{ left: t.x, top: t.y }}>
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} style={{ '--a': `${(i / 7) * 360}deg` }}>{i % 2 ? '✦' : '❄'}</span>
          ))}
        </span>
      ))}
      {/* Tagesgruß (einmal pro Tag) */}
      <AnimatePresence>
        {active && greeting && (
          <motion.button
            type="button"
            className="greeting-note"
            initial={{ y: 40, opacity: 0, rotate: -4 }}
            animate={{ y: 0, opacity: 1, rotate: -2 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 16 }}
            onClick={() => setGreeting(false)}
          >
            <span className="hand text-[22px] leading-none">Guten Morgen, {config.recipientName} ♥</span>
            <span className="text-[13px] font-bold mt-1">{getDailyMessage()}</span>
            <span className="text-[11px] opacity-60 mt-1">antippen zum Schließen</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && opening && (getDoor(opening)?.openFx === 'vlog' ? <VlogOpen key={opening} door={getDoor(opening)} /> : <BigDoorOpen key={opening} day={opening} door={getDoor(opening)} />)}
      </AnimatePresence>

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
                  <div className="text-[11px] font-semibold opacity-70 truncate mt-0.5">{app.opened.length}/24 offen · bis ich da bin:</div>
                  <div className="text-[12px] font-extrabold truncate">{cd.done ? 'ich bin da ♥' : <>✈ <Countdown compact /></>}</div>
                </div>
                <button type="button" onClick={() => app.setIntroDone(false)} className="paper-icon-btn" aria-label="Unsere Geschichte nochmal ansehen">
                  <BookOpen className="w-4 h-4" />
                </button>
                <button type="button" onClick={findDoor} className="chip-accent">
                  <Search className="w-3.5 h-3.5" strokeWidth={2.6} /> Türchen finden
                </button>

              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <AnimatePresence mode="wait">
                  <motion.div key={world} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="paper-pill hand text-[17px] whitespace-nowrap gap-1.5">
                    {WORLDS[world].title} <span className="text-[14px] opacity-70 whitespace-nowrap">♥ {hearts.length}/{HIDDEN_HEARTS.length}</span>
                  </motion.div>
                </AnimatePresence>
                <MusicPill paper />
              </div>
            </div>

            {/* Steuerung rechts */}
            <div className="ctrl-col pointer-events-auto absolute right-2 top-[58%] -translate-y-1/2 flex flex-col gap-2">
              <button type="button" className="ctrl-btn" onClick={() => zoomBy(1.4)} aria-label="Hineinzoomen"><Plus className="w-4 h-4" /></button>
              <button type="button" className="ctrl-btn" onClick={() => zoomBy(1 / 1.4)} aria-label="Herauszoomen"><Minus className="w-4 h-4" /></button>
              <button type="button" className="ctrl-btn" onClick={() => goWorld(world - 1)} disabled={world === 0} aria-label="Nach oben"><ChevronUp className="w-4 h-4" /></button>
              <button type="button" className="ctrl-btn" onClick={() => goWorld(world + 1)} disabled={world === WORLDS.length - 1} aria-label="Nach unten"><ChevronDown className="w-4 h-4" /></button>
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
