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
        style={{ top: `calc(env(safe-area-inset-top) + var(--banner-h) + ${HUD_TOP}px)` }}
      >
        <motion.div
          className="flex flex-col w-full"
          style={{ height: size.h * WORLDS.length || '200%' }}
          animate={track}
          drag={app.introDone ? 'y' : false}
          dragDirectionLock
          dragElastic={0.15}
          dragConstraints={{ top: -(WORLDS.length - 1) * size.h, bottom: 0 }}
          onDragStart={() => {
            dragging.current = true
          }}
          onDragEnd={(_, info) => {
            setTimeout(() => (dragging.current = false), 60)
            const th = size.h * 0.12
            if (info.offset.y < -th || info.velocity.y < -400) goWorld(world + 1)
            else if (info.offset.y > th || info.velocity.y > 400) goWorld(world - 1)
            else track.start({ y: -world * size.h })
          }}
        >
          {WORLDS.map((w, wi) => {
            const Scene = SCENES[w.id]
            return (
              <div key={w.id} className="relative w-full shrink-0 overflow-hidden" style={{ height: size.h || '100vh' }}>
                <div className={`world-ground ground-${w.id}`} style={{ height: (VIEW_H - 628) * size.scale + DOCK_PAD }} />
                <div className="absolute left-1/2 -translate-x-1/2" style={{ width: sceneW, height: sceneH, bottom: DOCK_PAD }}>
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
                    {WORLDS[world].title}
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
