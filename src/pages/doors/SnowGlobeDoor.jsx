import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Download, Gift, Lightbulb, Smartphone, Snowflake } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { sfx, unlockAudio } from './sfx'

const SnowGlobe3D = lazy(() => import('./SnowGlobe3D'))
const IMG = './media/snowglobe.jpg'

// Mitmach-Anleitung nach dem Auspacken
const STEPS = [
  { id: 'rotate', icon: '👆', title: 'Dreh die Kugel', text: 'Wisch mit dem Finger über die Kugel – sie dreht sich rundherum.' },
  { id: 'shake', icon: '📳', title: 'Jetzt schütteln!', text: 'Schüttel dein Handy richtig kräftig – oder tipp unten auf „Schütteln“.' },
  { id: 'light', icon: '💡', title: 'Licht aus … und wieder an', text: 'Tipp unten auf „Licht“ – einmal aus, einmal an.' },
  { id: 'gold', icon: '✨', title: 'Goldschnee', text: 'Tipp 3× ganz schnell auf die Kugel.' },
]

const CSS = `
.sg-bokeh{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,214,150,.9),rgba(255,214,150,0) 70%);pointer-events:none}
.sg-halo{position:absolute;top:6%;width:330px;height:330px;border-radius:50%;background:radial-gradient(circle,rgba(255,205,120,.4),rgba(255,180,90,.1) 45%,transparent 70%);filter:blur(8px);transition:opacity .8s;pointer-events:none}
`

export default function SnowGlobeDoor({ door }) {
  const [phase, setPhase] = useState('activate') // activate → gift → open
  const [light, setLight] = useState(true)
  const [shakeN, setShakeN] = useState(0)
  const [goldN, setGoldN] = useState(0)
  const [step, setStep] = useState(0)
  const [lightToggles, setLightToggles] = useState(0)
  const [info, setInfo] = useState(false)
  const [failed, setFailed] = useState(false)
  const [sensor, setSensor] = useState('off') // off | on | denied
  const [flash, setFlash] = useState(0)
  const music = useMusic()
  const taps = useRef([])
  const lastShake = useRef(0)
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const stepRef = useRef(step)
  stepRef.current = step

  const advance = useCallback((id) => {
    const cur = STEPS[stepRef.current]
    if (!cur || cur.id !== id) return
    const next = stepRef.current + 1
    setStep(next)
    if (next >= STEPS.length) {
      setTimeout(() => {
        sfx.success()
        confetti({ particleCount: 160, spread: 100, origin: { y: 0.5 }, colors: ['#4366c6', '#e3b3c1', '#ffd27a', '#ffffff'] })
      }, 500)
    } else sfx.click()
  }, [])

  const shake = useCallback(
    (power = 1) => {
      if (phaseRef.current !== 'open') return
      const now = Date.now()
      if (now - lastShake.current < 250) return
      lastShake.current = now
      setShakeN((n) => n + 1)
      sfx.jingle(power)
      navigator.vibrate?.(60)
      advance('shake')
    },
    [advance],
  )

  // Handy-Schütteln
  useEffect(() => {
    if (sensor !== 'on') return undefined
    let last = null
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity
      if (!a || a.x == null) return
      if (last) {
        const delta = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z)
        if (delta > 20) shake(Math.min(1.6, delta / 25))
      }
      last = { x: a.x, y: a.y, z: a.z }
    }
    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [sensor, shake])

  const activate = async () => {
    unlockAudio()
    music.play() // Weihnachtsmusik läuft im Hintergrund weiter
    sfx.click()
    let ok = true
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        ok = (await DeviceMotionEvent.requestPermission()) === 'granted'
      }
    } catch {
      ok = false
    }
    setSensor(ok ? 'on' : 'denied')
    setPhase('gift')
    sfx.rustle()
  }

  const unwrap = () => {
    if (phaseRef.current !== 'gift') return
    setPhase('open')
    navigator.vibrate?.([30, 60, 30])
    sfx.rumble(0.55)
    setTimeout(() => {
      sfx.boom()
      sfx.pop()
      setFlash((n) => n + 1)
      navigator.vibrate?.(120)
    }, 550)
    setTimeout(() => sfx.whoosh(), 620)
    setTimeout(() => sfx.reveal(), 1200)
    setTimeout(() => sfx.sparkle(), 2400)
  }

  const onTap = () => {
    if (phaseRef.current === 'gift') return unwrap()
    if (phaseRef.current !== 'open') return
    const now = Date.now()
    taps.current = [...taps.current.filter((x) => now - x < 1100), now]
    if (taps.current.length >= 3) {
      taps.current = []
      setGoldN((n) => n + 1)
      sfx.sparkle()
      navigator.vibrate?.([20, 40, 20, 40, 20])
      advance('gold')
    } else sfx.click()
  }

  const toggleLight = () => {
    setLight((l) => {
      const n = !l
      n ? sfx.lightOn() : sfx.lightOff()
      return n
    })
    setLightToggles((c) => {
      const n = c + 1
      if (n >= 2) advance('light')
      return n
    })
  }

  const cur = STEPS[step]
  const done = step >= STEPS.length

  return (
    <DoorLayout door={door}>
      <style>{CSS}</style>
      <div className="mx-auto w-full max-w-[420px]">
        <h1 className="text-center font-hand text-[40px] font-bold leading-none text-ink">{phase === 'open' ? 'Unsere Schneekugel ❄️' : 'Ein Geschenk für dich 🎁'}</h1>

        <div className="relative mt-4 overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_50%_35%,#2c3458,#121626_75%)] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          {[...Array(8)].map((_, i) => (
            <motion.span key={i} className="sg-bokeh" style={{ left: `${(i * 37) % 95}%`, top: `${(i * 53) % 90}%`, width: 14 + (i % 4) * 10, height: 14 + (i % 4) * 10 }} animate={{ y: [0, -18, 0], opacity: [0.12, 0.4, 0.12] }} transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: i * 0.4 }} />
          ))}

          <div className="relative h-[440px] w-full">
            {phase === 'activate' ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                <motion.div className="text-[96px] drop-shadow-[0_10px_25px_rgba(255,190,120,.45)]" animate={{ y: [0, -14, 0], rotate: [-6, 6, -6] }} transition={{ duration: 1.8, repeat: Infinity }}>
                  🎁
                </motion.div>
                <p className="font-hand text-[30px] font-bold leading-tight text-white">Da ist was für dich drin …</p>
                <p className="text-[13px] font-semibold leading-snug text-white/75">
                  Mach den Ton an 🔊 und erlaub gleich den Bewegungssensor –
                  <br />
                  dann kannst du die Kugel später echt schütteln.
                </p>
                <motion.button type="button" onClick={activate} whileTap={{ scale: 0.94 }} animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.3, repeat: Infinity }} className="btn-accent gap-2 !text-[24px]">
                  📱 Aktivieren &amp; loslegen
                </motion.button>
              </div>
            ) : failed ? (
              <div className="flex h-full items-center justify-center p-4">
                <img src={IMG} alt="Unsere Schneekugel" className="max-h-full rounded-2xl" />
              </div>
            ) : (
              <>
                <div className="sg-halo left-1/2 -translate-x-1/2" style={{ opacity: phase === 'open' && light ? 1 : 0.3 }} />
                <Suspense fallback={<div className="grid h-full place-items-center font-hand text-[26px] text-white/70">Einen Moment … ❄️</div>}>
                  <SnowGlobe3D light={light} shakeN={shakeN} goldN={goldN} open={phase === 'open'} onTap={onTap} onRotate={() => advance('rotate')} onError={() => setFailed(true)} />
                </Suspense>
                {flash > 0 && <motion.div key={flash} className="pointer-events-none absolute inset-0 bg-white" initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} />}
                <AnimatePresence>
                  {phase === 'gift' && (
                    <motion.div key="hint" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-1">
                      <motion.span className="text-[34px]" animate={{ y: [0, -10, 0] }} transition={{ duration: 0.9, repeat: Infinity }}>
                        👆
                      </motion.span>
                      <span className="font-hand text-[28px] font-bold text-white drop-shadow">Tipp aufs Geschenk!</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>

          {/* Anleitung / Steuerung */}
          <AnimatePresence>
            {phase === 'gift' && !failed && (
              <motion.div key="unwrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-3 pb-3">
                <button type="button" onClick={unwrap} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/90 py-3 text-[17px] font-extrabold text-ink">
                  <Gift className="h-5 w-5" /> Auspacken
                </button>
              </motion.div>
            )}
            {phase === 'open' && (
              <motion.div key="controls" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.4 }} className="space-y-2 px-3 pb-3">
                <AnimatePresence mode="wait">
                  {!done ? (
                    <motion.div key={cur.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-3 py-2.5 text-white backdrop-blur">
                      <motion.span className="text-[30px]" animate={cur.id === 'shake' ? { rotate: [-18, 18, -18] } : { scale: [1, 1.2, 1] }} transition={{ duration: cur.id === 'shake' ? 0.35 : 1.1, repeat: Infinity }}>
                        {cur.icon}
                      </motion.span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] font-extrabold">{cur.title}</span>
                          <span className="ml-auto text-[11px] font-bold text-white/60">
                            {step + 1}/{STEPS.length}
                          </span>
                        </div>
                        <div className="text-[12.5px] font-semibold leading-snug text-white/80">{cur.text}</div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="rounded-2xl bg-white/10 px-3 py-3 text-center text-white">
                      <div className="font-hand text-[28px] font-bold leading-none">Frohe Weihnachten, Angelina ♥</div>
                      <div className="mt-1 text-[12px] font-semibold text-white/70">Du kannst jetzt alles so oft machen, wie du willst.</div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="grid grid-cols-2 gap-2">
                  <motion.button type="button" onClick={() => shake(1.2)} whileTap={{ scale: 0.94, rotate: -3 }} className={`flex items-center justify-center gap-2 rounded-2xl bg-white/90 py-3 text-[16px] font-extrabold text-ink ${cur?.id === 'shake' ? 'ring-4 ring-[#ffd27a]' : ''}`}>
                    <Snowflake className="h-5 w-5" /> Schütteln
                  </motion.button>
                  <motion.button type="button" onClick={toggleLight} whileTap={{ scale: 0.94 }} className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-[16px] font-extrabold transition-colors ${light ? 'bg-[#ffd27a] text-[#5a3b00]' : 'bg-white/15 text-white'} ${cur?.id === 'light' ? 'ring-4 ring-white/70' : ''}`}>
                    <Lightbulb className="h-5 w-5" /> Licht {light ? 'an' : 'aus'}
                  </motion.button>
                </div>
                {sensor === 'denied' && <p className="text-center text-[11px] font-semibold text-white/55">Bewegungssensor ist aus – nimm einfach den Schütteln-Button ❄️</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-3 flex justify-center gap-2 text-[12px] font-bold text-ink/75">
          <a href={IMG} download="angelina-schneekugel.jpg" className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/30 px-3 py-1.5">
            <Download className="h-4 w-4" /> Für Sperrbildschirm speichern
          </a>
          <button type="button" onClick={() => setInfo((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/30 px-3 py-1.5">
            <Smartphone className="h-4 w-4" /> Auf Homescreen
          </button>
        </div>
        <AnimatePresence>
          {info && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 rounded-2xl bg-white/70 px-4 py-2 text-center text-[13px] font-semibold text-ink">
              In Safari unten auf „Teilen“ tippen
              <br />→ „Zum Home-Bildschirm“ – fertig, dein Kalender als App ♥
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}
