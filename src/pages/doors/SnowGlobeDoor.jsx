import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Download, Gift, Lightbulb, Smartphone, Snowflake } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { sfx, unlockAudio } from './sfx'
import { daysUntilDoor } from '../../lib/time'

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
.cd-beat{animation:cdbeat 1.1s ease-in-out .5s infinite}@keyframes cdbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.16)}28%{transform:scale(.96)}42%{transform:scale(1.1)}70%{transform:scale(1)}}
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
  const [countdown, setCountdown] = useState(false)
  const [shown, setShown] = useState(24)
  const daysLeft = Math.max(0, daysUntilDoor(25))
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
    setTimeout(() => setCountdown(true), 4300)
  }

  const onTap = () => {
    if (phaseRef.current === 'gift') return unwrap()
    if (phaseRef.current !== 'open') return
    const now = Date.now()
    taps.current = [...taps.current.filter((x) => now - x < 1500), now]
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

  // Countdown zählt sichtbar runter: 24 → noch X Tage
  useEffect(() => {
    if (!countdown) return undefined
    setShown(24)
    let n = 24
    const id = setInterval(() => {
      n -= 1
      if (n < daysLeft) return clearInterval(id)
      setShown(n)
      sfx.click()
      if (n === daysLeft) {
        clearInterval(id)
        setTimeout(() => sfx.reveal(), 150)
        navigator.vibrate?.([40, 60, 40, 60, 120])
        const colors = ['#ffd27a', '#e3b3c1', '#4366c6', '#ffffff', '#ff8fb0']
        const end = Date.now() + 2600
        ;(function fw() {
          confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors })
          confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors })
          if (Date.now() < end) requestAnimationFrame(fw)
        })()
        ;[300, 900, 1500].forEach((d, i) =>
          setTimeout(() => {
            confetti({ particleCount: 70, spread: 360, startVelocity: 28, gravity: 0.7, ticks: 120, origin: { x: [0.3, 0.7, 0.5][i], y: [0.35, 0.3, 0.25][i] }, colors, shapes: ['star'] })
            sfx.boom()
          }, d),
        )
      }
    }, 260)
    return () => clearInterval(id)
  }, [countdown, daysLeft])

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
                {phase === 'open' && cur?.id === 'rotate' && (
                  <motion.div className="pointer-events-none absolute left-1/2 top-[42%] text-[44px]" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0], x: [-70, 50, 50, -70] }} transition={{ delay: 2.8, duration: 2.2, repeat: Infinity }}>
                    👆
                  </motion.div>
                )}
                {phase === 'open' && cur?.id === 'gold' && (
                  <div className="pointer-events-none absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2">
                    <motion.div className="h-24 w-24 rounded-full border-4 border-[#ffd27a]" animate={{ scale: [0.8, 1.3], opacity: [0.9, 0] }} transition={{ duration: 1, repeat: Infinity }} />
                    <div className="absolute inset-0 grid place-items-center font-hand text-[26px] font-bold text-[#ffd27a] drop-shadow">3× tippen</div>
                  </div>
                )}
                <AnimatePresence>
                  {countdown && (
                    <motion.div key="cd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#121626]/80 px-6 text-center text-white backdrop-blur-sm" onClick={() => shown === daysLeft && setCountdown(false)}>
                      <motion.div className="absolute top-10 text-[40px]" initial={{ x: -260, y: 30, rotate: 10 }} animate={{ x: 260, y: -20, rotate: -5 }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>
                        ✈️
                      </motion.div>
                      <p className="text-[15px] font-extrabold uppercase tracking-[0.2em] text-white/70">Noch</p>
                      <motion.div key={shown} initial={{ scale: 1.6, opacity: 0, rotateX: -90 }} animate={{ scale: 1, opacity: 1, rotateX: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} className={`font-hand text-[140px] font-bold leading-none text-[#ffd27a] drop-shadow-[0_0_30px_rgba(255,200,110,.6)] ${shown === daysLeft ? 'cd-beat' : ''}`}>
                        {shown}
                      </motion.div>
                      <p className="text-[22px] font-extrabold">{shown === 1 ? 'Tag' : 'Tage'}</p>
                      {shown === daysLeft && (
                        <>
                          <motion.div className="pointer-events-none absolute left-0 top-[18%] flex items-center gap-1" initial={{ x: -320 }} animate={{ x: 460 }} transition={{ duration: 3.6, ease: 'easeInOut' }}>
                            <span className="whitespace-nowrap rounded-md bg-[#ffd27a] px-2 py-0.5 text-[13px] font-extrabold text-[#5a3b00] shadow">Noch {daysLeft} Tage ♥</span>
                            <span className="text-[14px] text-white/60">〰</span>
                            <span className="text-[38px]">✈️</span>
                          </motion.div>
                          {[...Array(16)].map((_, i) => (
                            <motion.span key={i} className="pointer-events-none absolute top-0 text-[22px]" style={{ left: `${(i * 61) % 96}%` }} initial={{ y: -40, opacity: 0 }} animate={{ y: 520, opacity: [0, 1, 1, 0], rotate: (i % 2 ? 1 : -1) * 40 }} transition={{ delay: 0.3 + (i % 8) * 0.18, duration: 2.6 + (i % 3) * 0.5, ease: 'easeIn' }}>
                              {i % 3 ? '♥' : '❄️'}
                            </motion.span>
                          ))}
                        </>
                      )}
                      {shown === daysLeft && (
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                          <p className="mt-3 font-hand text-[30px] font-bold leading-tight">… dann steh ich vor deiner Tür ♥</p>
                          <p className="mt-1 text-[13px] font-semibold text-white/70">Am Weihnachtsmorgen, 25.12. ✈</p>
                          <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={() => setCountdown(false)} className="mt-5 rounded-2xl bg-white/90 px-6 py-2.5 text-[16px] font-extrabold text-ink">
                            Zurück zur Kugel ❄️
                          </motion.button>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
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
                          <button type="button" onClick={() => advance(cur.id)} className="text-[11px] font-bold text-white/50 underline underline-offset-2">
                            weiter
                          </button>
                        </div>
                        <div className="text-[12.5px] font-semibold leading-snug text-white/80">{cur.text}</div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="rounded-2xl bg-white/10 px-3 py-3 text-center text-white">
                      <div className="font-hand text-[28px] font-bold leading-none">Frohe Weihnachten, Angelina ♥</div>
                      <div className="mt-1 text-[12px] font-semibold text-white/70">Du kannst jetzt alles so oft machen, wie du willst.</div>
                      <button type="button" onClick={() => setCountdown(true)} className="mt-2 text-[12px] font-bold text-[#ffd27a] underline underline-offset-2">Countdown nochmal ansehen ✈</button>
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
