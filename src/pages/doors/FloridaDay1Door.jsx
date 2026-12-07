import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Car, Check, Hotel, Plane, Sunset } from 'lucide-react'
import DoorLayout from '../DoorLayout'

const PLAN = [
  { time: '09:00 Uhr', Icon: Plane, title: 'Abflug Richtung Sonne ✈️', text: 'Koffer sind gepackt, Winterjacke aus, Urlaubsmodus an!' },
  { time: '12:30 Uhr', Icon: Car, title: 'Landung in Florida & Mietwagen 🚗', text: 'Ankommen, warmes Wetter spüren und unseren Roadtrip-Wagen abholen.' },
  { time: '15:00 Uhr', Icon: Hotel, title: 'Check-in in Naples 🏨', text: 'Ankunft im La Quinta Inn & Suites Naples Downtown, kurz frisch machen und ankommen.' },
  { time: '17:30 Uhr', Icon: Sunset, title: 'Erster Abend in Florida 🌅', text: 'Erster Spaziergang, richtig gut essen gehen und auf unseren Trip anstoßen!' },
]
const CHECKS = ['Sonnenbrille & Sommer-Outfits am Start', 'Kamera-Speicher für 1.000 Fotos frei', 'Maximale Vorfreude aktiviert']

const WINTER = 'linear-gradient(160deg,#141a33 0%,#2c3458 55%,#4366c6 100%)'
const FLORIDA = 'linear-gradient(160deg,#1fb5b0 0%,#ff8a6b 55%,#ffcc5c 100%)'

export default function FloridaDay1Door({ door }) {
  const [phase, setPhase] = useState('pass') // pass → flying → plan
  const [temp, setTemp] = useState(-4)
  const [checked, setChecked] = useState([false, false, false])
  const done = checked.every(Boolean)

  const board = () => {
    if (phase !== 'pass') return
    setPhase('flying')
    navigator.vibrate?.(40)
    setTimeout(() => setPhase('plan'), 1600)
  }

  // Temperatur-Zähler: −4 °C → 26 °C
  useEffect(() => {
    if (phase !== 'flying') return undefined
    let t = -4
    const id = setInterval(() => {
      t += 1
      setTemp(t)
      if (t >= 26) clearInterval(id)
    }, 1400 / 30)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (!done) return
    const colors = ['#1fb5b0', '#ff8a6b', '#ffcc5c', '#ffffff']
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, colors })
    setTimeout(() => confetti({ particleCount: 80, spread: 140, startVelocity: 25, origin: { y: 0.4 }, colors }), 400)
  }, [done])

  const sunny = phase !== 'pass'

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[420px]">
        <div className="relative overflow-hidden rounded-[26px] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          {/* Hintergrund: Winter → Florida */}
          <div className="absolute inset-0" style={{ background: WINTER }} />
          <motion.div className="absolute inset-0" style={{ background: FLORIDA }} initial={{ opacity: 0 }} animate={{ opacity: sunny ? 1 : 0 }} transition={{ duration: 1.6 }} />
          {!sunny && [...Array(18)].map((_, i) => (
            <motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-white/80" style={{ left: `${(i * 37) % 100}%` }} initial={{ y: -10 }} animate={{ y: 700 }} transition={{ duration: 5 + (i % 4), repeat: Infinity, delay: i * 0.3, ease: 'linear' }} />
          ))}
          {sunny && <motion.div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#fff3b0] blur-xl" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 0.8, scale: 1 }} transition={{ duration: 1.6 }} />}

          <div className="relative px-4 py-6">
            {/* Temperatur */}
            <div className="mb-4 flex justify-center">
              <motion.div key={sunny ? 's' : 'w'} className="rounded-full bg-white/20 px-4 py-1.5 text-[15px] font-extrabold text-white backdrop-blur" animate={{ scale: phase === 'flying' ? [1, 1.08, 1] : 1 }} transition={{ duration: 0.4, repeat: phase === 'flying' ? Infinity : 0 }}>
                {temp >= 26 ? '26°C ☀️' : `${temp}°C ${temp < 5 ? '❄️' : '🌤️'}`}
              </motion.div>
            </div>

            <AnimatePresence mode="wait">
              {phase !== 'plan' ? (
                <motion.div key="pass" exit={{ opacity: 0, y: -30, scale: 0.95 }} transition={{ duration: 0.4 }} className="relative">
                  {/* Boarding-Pass */}
                  <motion.div initial={{ y: 30, opacity: 0, rotate: -2 }} animate={{ y: 0, opacity: 1, rotate: 0 }} className="relative overflow-hidden rounded-[22px] bg-white/95 text-[#14213d] shadow-2xl">
                    <div className="flex items-center justify-between bg-[#14213d] px-4 py-3 text-white">
                      <span className="text-[12px] font-extrabold tracking-[.18em]">BOARDING PASS • FLORIDA TRIP</span>
                      <Plane className="h-5 w-5" />
                    </div>
                    <div className="space-y-3 px-4 py-4">
                      <div>
                        <div className="text-[10px] font-extrabold tracking-[.2em] text-[#14213d]/50">DATUM</div>
                        <div className="text-[17px] font-black">SAMSTAG, 02. JANUAR</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-extrabold tracking-[.2em] text-[#14213d]/50">ROUTE</div>
                        <div className="text-[19px] font-black">WINTER ❄ ✈ FLORIDA 🌴</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-extrabold tracking-[.2em] text-[#14213d]/50">PASSAGIERE</div>
                        <div className="text-[17px] font-black">Angelina &amp; Maxi</div>
                      </div>
                    </div>
                    {/* Abriss-Linie */}
                    <div className="relative border-t-2 border-dashed border-[#14213d]/25">
                      <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#2c3458]" />
                      <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#2c3458]" />
                    </div>
                    <div className="flex items-center gap-3 px-4 py-4">
                      <div className="h-10 flex-1 rounded bg-[repeating-linear-gradient(90deg,#14213d_0_2px,transparent_2px_4px,#14213d_4px_7px,transparent_7px_9px)] opacity-80" />
                      <motion.button type="button" onClick={board} disabled={phase !== 'pass'} whileTap={{ scale: 0.95 }} animate={phase === 'pass' ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.3, repeat: Infinity }} className="rounded-2xl bg-[#ff8a6b] px-4 py-3 text-[16px] font-extrabold text-white shadow-lg disabled:opacity-60">
                        ✈ Boarding starten
                      </motion.button>
                    </div>
                  </motion.div>

                  {/* Flug-Animation */}
                  {phase === 'flying' && (
                    <div className="pointer-events-none absolute inset-0">
                      <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full">
                        <motion.path d="M 10 180 Q 150 -20 290 60" fill="none" stroke="white" strokeWidth="3" strokeDasharray="6 8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: 'easeInOut' }} />
                      </svg>
                      <motion.div className="absolute text-[36px]" style={{ offsetPath: 'path("M 10 180 Q 150 -20 290 60")', offsetRotate: 'auto' }} initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: '100%' }} transition={{ duration: 1.4, ease: 'easeInOut' }}>
                        ✈️
                      </motion.div>
                      <motion.div className="absolute right-0 top-4 text-[40px]" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8 }}>
                        🌴
                      </motion.div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div key="plan" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <h2 className="text-center font-hand text-[36px] font-bold leading-none text-white drop-shadow">Tag 1: Ab nach Florida! 🌴</h2>
                  <p className="mt-1 text-center text-[13px] font-bold text-white/90">Samstag, 02. Januar</p>

                  {/* Timeline */}
                  <motion.div className="mt-4 space-y-3" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.22, delayChildren: 0.2 } } }}>
                    {PLAN.map(({ time, Icon, title, text }) => (
                      <motion.div key={title} variants={{ hidden: { opacity: 0, x: 60 }, show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 160, damping: 18 } } }} className="flex gap-3 rounded-2xl border border-white/40 bg-white/25 p-3 text-white shadow-lg backdrop-blur-md">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/90 text-[#ff8a6b]">
                          <Icon className="h-6 w-6" />
                        </span>
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-[#14213d]/70 px-2 py-0.5 text-[11px] font-extrabold">{time}</span>
                          <div className="mt-1 text-[15px] font-extrabold leading-tight">{title}</div>
                          <div className="text-[12.5px] font-semibold leading-snug text-white/90">{text}</div>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>

                  {/* Checkliste */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }} className="mt-5 rounded-2xl bg-white/90 p-4 text-[#14213d] shadow-xl">
                    <div className="text-[16px] font-black">Ready for Takeoff? 🛫</div>
                    <div className="mt-2 space-y-2">
                      {CHECKS.map((c, i) => (
                        <motion.button key={c} type="button" whileTap={{ scale: 0.97 }} onClick={() => setChecked((arr) => arr.map((v, j) => (j === i ? !v : v)))} className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left text-[14px] font-bold transition-colors ${checked[i] ? 'border-[#1fb5b0] bg-[#1fb5b0]/15' : 'border-[#14213d]/15'}`}>
                          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${checked[i] ? 'border-[#1fb5b0] bg-[#1fb5b0] text-white' : 'border-[#14213d]/30'}`}>{checked[i] && <Check className="h-4 w-4" strokeWidth={3} />}</span>
                          {c}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>

                  <AnimatePresence>
                    {done && (
                      <motion.div key="go" initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} className="mt-4 rounded-2xl bg-gradient-to-br from-[#ffcc5c] to-[#ff8a6b] p-4 text-center text-white shadow-[0_0_35px_rgba(255,204,92,.8)]">
                        <div className="font-hand text-[30px] font-bold leading-tight">Let’s go! Am 2. Januar geht’s richtig rund 🌴✨</div>
                        <div className="mt-1 text-[13px] font-semibold text-white/95">(Und mach dich schon mal bereit für Tag 2 in den Everglades!)</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </DoorLayout>
  )
}
