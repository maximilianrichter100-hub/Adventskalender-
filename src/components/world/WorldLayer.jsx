import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Clapperboard, Coffee, House, Palette, Plane, Search } from 'lucide-react'
import NorthPoleScene from './NorthPoleScene'
import { VIEWS, doorView, getPlacement } from './layout'
import IntroOverlay from '../ui/IntroOverlay'
import MusicPill from '../ui/MusicPill'
import { THEMES, useApp } from '../../context/AppContext'
import { useMusic } from '../../context/MusicContext'
import { DOORS, LOCATIONS, LOCATION_ORDER } from '../../lib/doors'
import { useNow } from '../../lib/useNow'
import { daysUntilDoor, formatToday, getCountdown, getDecemberDay, isDoorUnlocked, isPreview } from '../../lib/time'

const DOCK_ICONS = { village: House, postoffice: Coffee, cinema: Clapperboard, airport: Plane }

export default function WorldLayer({ active }) {
  const navigate = useNavigate()
  const app = useApp()
  const music = useMusic()
  const apiRef = useRef(null)
  const wobbleSignal = useRef({})
  const [highlight, setHighlight] = useState(null)
  const [station, setStation] = useState('village')
  const busy = useRef(false)
  const wasActive = useRef(active)
  const now = useNow(30000)

  // Zurück von einer Türchen-Seite → sanft zurück zur Station fliegen
  useEffect(() => {
    if (active && !wasActive.current && app.introDone) {
      busy.current = false
      const t = setTimeout(() => apiRef.current?.flyTo(VIEWS[station] || VIEWS.village, 1.3), 60)
      wasActive.current = active
      return () => clearTimeout(t)
    }
    wasActive.current = active
  }, [active, app.introDone, station])

  const getDoorState = useCallback(
    (day) => {
      if (!isDoorUnlocked(day, now)) return 'locked'
      return app.opened.includes(day) ? 'opened' : 'available'
    },
    [app.opened, now],
  )

  const onDoorClick = useCallback(
    (placement) => {
      if (!app.introDone || busy.current) return
      const day = placement.day
      if (!isDoorUnlocked(day)) {
        wobbleSignal.current[day] = performance.now()
        const n = daysUntilDoor(day)
        app.showToast(`Geduld! 🔒 Noch ${n} ${n === 1 ? 'Tag' : 'Tage'} bis zu Türchen ${day}`)
        return
      }
      busy.current = true
      setStation(placement.stationId)
      apiRef.current?.flyTo(
        doorView(placement, 2.2, 0.1),
        0.5,
        () => navigate(`/tag/${day}`),
        { fit: false },
      )
    },
    [app, navigate],
  )

  const start = () => {
    music.play() // direkt im Klick → iOS-konform
    app.setIntroDone(true)
    apiRef.current?.flyTo(VIEWS.village, 3.2)
  }

  const goStation = (id) => {
    setStation(id)
    apiRef.current?.flyTo(VIEWS[id], 1.6)
  }

  const findDoor = () => {
    const dDay = getDecemberDay()
    let day
    if (isPreview) {
      day = DOORS.find((d) => !app.opened.includes(d.day))?.day ?? Math.min(24, Math.max(1, dDay))
    } else if (dDay < 1) day = 1
    else if (dDay > 24) day = DOORS.find((d) => !app.opened.includes(d.day))?.day ?? 24
    else day = dDay
    const p = getPlacement(day)
    if (!p) return
    setStation(p.stationId)
    apiRef.current?.flyTo(doorView(p, 4.6, 1.1), 1.8, () => {
      setHighlight({ day, until: performance.now() + 5000 })
    })
    if (!isDoorUnlocked(day)) {
      const n = daysUntilDoor(day)
      app.showToast(`Türchen ${day} öffnet sich in ${n} ${n === 1 ? 'Tag' : 'Tagen'} ✨`)
    }
  }

  const themeName = THEMES.find((t) => t.id === app.theme)?.name
  const cd = getCountdown(now)

  return (
    <div className="fixed inset-0" style={{ visibility: active ? 'visible' : 'hidden' }} aria-hidden={!active}>
      <div className="absolute inset-0">
        <NorthPoleScene
          active={active}
          theme={app.theme}
          apiRef={apiRef}
          autoRotate={!app.introDone}
          getDoorState={getDoorState}
          onDoorClick={onDoorClick}
          wobbleSignal={wobbleSignal}
          highlight={highlight}
        />
      </div>

      <AnimatePresence>{active && !app.introDone && <IntroOverlay openedCount={app.opened.length} onStart={start} />}</AnimatePresence>

      <AnimatePresence>
        {active && app.introDone && (
          <motion.div
            key="hud"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="pointer-events-none absolute inset-0 z-30"
          >
            {/* Top-Leiste */}
            <div className="pointer-events-auto absolute inset-x-0 top-0 px-3 pt-[calc(env(safe-area-inset-top)+var(--banner-h)+10px)]">
              <div className="glass flex items-center gap-2 rounded-2xl px-3 py-2 text-white">
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="text-[13px] font-semibold truncate">{formatToday(now)}</div>
                  <div className="text-[11px] text-white/65 truncate">
                    {cd.done ? 'Heute fliege ich zu dir ✈' : `Noch ${cd.days} ${cd.days === 1 ? 'Tag' : 'Tage'} ✈`}
                  </div>
                </div>
                <button type="button" onClick={findDoor} className="chip-gold">
                  <Search className="w-3.5 h-3.5" strokeWidth={2.6} /> Türchen finden
                </button>
                <button
                  type="button"
                  onClick={() => {
                    app.cycleTheme()
                  }}
                  className="icon-btn w-9 h-9 bg-white/10"
                  aria-label={`Atmosphäre wechseln (aktuell: ${themeName})`}
                  title={themeName}
                >
                  <Palette className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-2 flex justify-between items-start gap-2">
                <ThemeLabel name={themeName} />
                <MusicPill className="pointer-events-auto" />
              </div>
            </div>

            {/* Dock */}
            <div className="pointer-events-auto absolute inset-x-0 bottom-0 px-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
              <div className="glass mx-auto grid max-w-md grid-cols-4 gap-1 rounded-[22px] p-1.5">
                {LOCATION_ORDER.map((id) => {
                  const Icon = DOCK_ICONS[id]
                  const activeSt = station === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => goStation(id)}
                      className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-medium transition ${
                        activeSt ? 'bg-white/15 text-gold-300' : 'text-white/80 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2} />
                      <span className="truncate max-w-full px-1">{LOCATIONS[id].name}</span>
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

function ThemeLabel({ name }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={name}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="glass rounded-full px-3 py-1.5 text-[11px] font-medium text-white/80"
      >
        {name}
      </motion.div>
    </AnimatePresence>
  )
}
