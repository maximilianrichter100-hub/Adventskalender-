import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { config } from '../../config'
import { sfx, unlockAudio } from './sfx'
import { isSpeaking, playVoice, setVoiceHooks, stopVoice, unlockVoices } from './voice'
import { playSound, unlockSounds } from './sounds'

const Nikolaus3D = lazy(() => import('./Nikolaus3D'))
const COLORS = ['#c8263a', '#ffd27a', '#ffffff', '#4366c6', '#e3b3c1']

function Hint({ icon, title, text, children, k }) {
  return (
    <motion.div key={k} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} className="flex items-center gap-3 rounded-2xl border border-white/20 bg-[#141a33]/80 px-3 py-2.5 text-white backdrop-blur">
      <motion.span className="text-[30px]" animate={{ scale: [1, 1.18, 1], rotate: [0, -8, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
        {icon}
      </motion.span>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-extrabold leading-tight">{title}</div>
        <div className="text-[12.5px] font-semibold leading-snug text-white/80">{text}</div>
        {children}
      </div>
    </motion.div>
  )
}

/** Abschluss: Schlitten fliegt zur 700 Hunt Lane und lässt ein Geschenk vor der Tür */
function Speaking({ className = '' }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className={`flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[#c8263a] shadow-lg ${className}`}>
      <span className="text-[20px]">🎅</span>
      <span className="flex h-4 items-end gap-[3px]">
        {[0, 1, 2, 3].map((i) => (
          <motion.span key={i} className="w-[3px] rounded-full bg-[#c8263a]" animate={{ height: [4, 16, 6, 12, 4] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12 }} />
        ))}
      </span>
      <span className="text-[12px] font-extrabold">spricht …</span>
    </motion.div>
  )
}

function FinalScene({ onLook, looked, onReplay, ready, speaking }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-20 overflow-hidden bg-[radial-gradient(circle_at_50%_20%,#2c3458,#0f1222_80%)] text-white">
      {[...Array(40)].map((_, i) => (
        <motion.span key={i} className="absolute h-1 w-1 rounded-full bg-white" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 55}%` }} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.5 + (i % 4) * 0.5, repeat: Infinity, delay: i * 0.1 }} />
      ))}
      {/* Mond */}
      <div className="absolute right-6 top-6 h-14 w-14 rounded-full bg-[#fff6d8] shadow-[0_0_40px_10px_rgba(255,240,200,.35)]" />
      {/* Schlitten mit Rentieren + Glitzerspur */}
      <motion.div className="absolute left-0 top-[4%] flex items-end text-[34px]" initial={{ x: -320, y: 0 }} animate={{ x: 520, y: [0, -30, 10, -20, 0] }} transition={{ duration: 4.2, ease: 'easeInOut' }}>
        <span className="mr-1 h-[2px] w-40 self-center rounded bg-gradient-to-r from-transparent to-[#ffd27a]" />
        <span>🛷</span>
        <span className="text-[26px]">🦌🦌</span>
      </motion.div>
      {/* Geschenk fällt vor die Tür */}
      <motion.div className="absolute left-1/2 text-[34px]" style={{ marginLeft: -6 }} initial={{ top: '8%', opacity: 0, rotate: -40 }} animate={{ top: ['8%', '8%', '55%', '52%', '55%'], opacity: [0, 1, 1, 1, 1], rotate: [-40, -40, 10, -5, 0] }} transition={{ duration: 3.4, times: [0, 0.45, 0.8, 0.9, 1], delay: 1 }}>
        🎁
      </motion.div>
      {/* Haus */}
      <div className="absolute inset-x-0 bottom-[37%] flex justify-center"><motion.svg viewBox="0 0 200 170" className="w-[44%]" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
        <rect x="0" y="150" width="200" height="20" fill="#eef3ff" />
        <polygon points="20,70 100,15 180,70" fill="#f6efe2" stroke="#4366c6" strokeWidth="3" />
        <rect x="32" y="68" width="136" height="84" fill="#e8b4c4" stroke="#4366c6" strokeWidth="3" />
        <rect x="46" y="84" width="26" height="24" fill="#ffd27a" stroke="#4366c6" strokeWidth="2.5">
          <animate attributeName="fill" values="#ffd27a;#ffe9b0;#ffd27a" dur="2s" repeatCount="indefinite" />
        </rect>
        <rect x="128" y="84" width="26" height="24" fill="#ffd27a" stroke="#4366c6" strokeWidth="2.5">
          <animate attributeName="fill" values="#ffe9b0;#ffd27a;#ffe9b0" dur="2.4s" repeatCount="indefinite" />
        </rect>
        <rect x="86" y="100" width="28" height="52" rx="2" fill="#c8263a" stroke="#4366c6" strokeWidth="2.5" />
        <circle cx="100" cy="114" r="7" fill="none" stroke="#2f6e4a" strokeWidth="3.5" />
        <circle cx="108" cy="128" r="2" fill="#ffd27a" />
        <rect x="58" y="54" width="84" height="14" rx="3" fill="#fff" stroke="#4366c6" strokeWidth="2" />
        <text x="100" y="65" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4366c6" fontFamily="Inter, sans-serif">
          {config.address || '700 Hunt Lane'}
        </text>
      </motion.svg></div>
      {/* Text */}
      <div className="absolute inset-x-0 top-[9%] px-5 text-center">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="font-hand text-[34px] font-bold leading-none text-[#ffd27a]">
          Ho ho ho, {config.recipientName}! 🎅
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="mt-2 text-[14px] font-semibold leading-snug text-white/90">
          Du musst heute nicht nur die Türchen hier drin öffnen …
          <br />
          <b className="text-white">sondern auch deine echte Haustür daheim – geh selbst nachschauen!</b>
        </motion.p>
      </div>
      <AnimatePresence>{speaking && <Speaking className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2" />}</AnimatePresence>
      {ready && (
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }} className="absolute inset-x-0 bottom-3 z-10 px-4 text-center">
        {!looked ? (
          <>
            <div className="mb-2 rounded-2xl border-2 border-[#ffd27a] bg-[#1b2140] px-3 py-2 text-left">
              <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#ffd27a]">Deine echte Haustür 🚪</p>
              <p className="text-[14px] font-semibold leading-snug text-white">
                Der Nikolaus war <b>persönlich bei dir</b> und hat dir etwas <b>vor die Tür gelegt</b>.
              </p>
              <p className="mt-1 text-[13px] font-bold text-white">
                📍 {config.address || '700 Hunt Lane'} · 🕗 heute zwischen <span className="text-[#ffd27a]">8 und 11 Uhr</span>
              </p>
            </div>
            <motion.button type="button" onClick={onLook} whileTap={{ scale: 0.95 }} animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.2, repeat: Infinity }} className="btn-accent w-full !text-[22px]">
              Ich schau sofort nach! 🏃‍♀️
            </motion.button>
          </>
        ) : (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <p className="font-hand text-[28px] font-bold leading-tight">Viel Spaß beim Auspacken ♥</p>
            <p className="text-[12px] font-semibold text-white/70">– dein Maxi (und der Nikolaus)</p>
            <button type="button" onClick={onReplay} className="mt-2 text-[12px] font-bold text-[#ffd27a] underline underline-offset-2">
              Abenteuer nochmal spielen
            </button>
          </motion.div>
        )}
      </motion.div>
      )}
    </motion.div>
  )
}

export default function NikolausDoor({ door }) {
  const music = useMusic()
  const [phase, setPhase] = useState('start') // start → play → final
  const [step, setStep] = useState('quest') // quest → door1 → knock → hold → nikolaus
  const [stars, setStars] = useState(0)
  const [knocks, setKnocks] = useState(0)
  const [hold, setHold] = useState(0)
  const [misses, setMisses] = useState(0)
  const [hoho, setHoho] = useState(false)
  const [looked, setLooked] = useState(false)
  const [failed, setFailed] = useState(false)
  const [run, setRun] = useState(0)
  const missRef = useRef(0)

  const start = () => {
    unlockAudio()
    unlockVoices()
    unlockSounds()
    music.play()
    sfx.click()
    setPhase('play')
    speak(0)
  }

  // Musik während der Stimme pausieren, danach weiter
  const [speaking, setSpeaking] = useState(false)
  const [finalReady, setFinalReady] = useState(false)
  const musicRef = useRef(music)
  musicRef.current = music
  // Musik aus, solange der Nikolaus spricht – zusätzlich Wächter, falls sie wieder anspringt
  useEffect(() => {
    setVoiceHooks({
      onSpeak: () => {
        setSpeaking(true)
        musicRef.current.pauseForMedia()
      },
      onEnded: (i) => {
        if (i === 2) setFinalReady(true) // Info-Karte erst nach der Botschaft
      },
      onSilent: () => {
        setSpeaking(false)
        musicRef.current.resumeFromMedia()
      },
    })
    const guard = setInterval(() => {
      if (isSpeaking()) musicRef.current.pauseForMedia()
    }, 400)
    return () => {
      clearInterval(guard)
      setVoiceHooks(null)
      stopVoice()
    }
  }, [])
  const speak = useCallback((i, queue = false) => playVoice(i, { queue }), [])

  const onEvent = useCallback((name, d) => {
    if (name === 'star') {
      setStars(d)
      playSound('clicks')
      setTimeout(() => playSound('star'), 250)
      navigator.vibrate?.(40)
    } else if (name === 'miss') {
      missRef.current += 1
      setMisses(missRef.current)
      if (missRef.current === 2) speak(3, true) // Tipp: Tanne, Schneemann, Haus
    }
    else if (name === 'quest-done') {
      setStep('door1')
      playSound('sparkle')
      setTimeout(() => speak(4), 500)
    } else if (name === 'door') {
      playSound('creak')
      if (d === 1) {
        setStep('knock')
        setTimeout(() => speak(5), 1500)
      }
      if (d === 2) {
        setStep('hold')
        setTimeout(() => speak(6), 1500)
      }
      if (d === 3) setStep('nikolaus')
    } else if (name === 'knock') {
      setKnocks(d)
      playSound('knock')
      navigator.vibrate?.(30)
    } else if (name === 'hold-start') playSound('rumble')
    else if (name === 'hold') setHold(d)
    else if (name === 'nikolaus') {
      playSound('boom')
      setTimeout(() => speak(1), 900)
      setTimeout(() => sfx.reveal(), 1500)
      setHoho(true)
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.45 }, colors: COLORS })
      navigator.vibrate?.([60, 40, 60])
    } else if (name === 'reveal-done') {
      setTimeout(() => {
        setPhase('final')
        sfx.magic()
        setTimeout(() => speak(2), 2200)
        setTimeout(() => setFinalReady(true), 26000) // Sicherheitsnetz
      }, 900)
    }
  }, [speak])

  const look = () => {
    setLooked(true)
    sfx.success()
    setTimeout(() => speak(7, true), 600)
    const end = Date.now() + 2200
    ;(function fw() {
      confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: COLORS })
      confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: COLORS })
      if (Date.now() < end) requestAnimationFrame(fw)
    })()
  }

  const replay = () => {
    stopVoice()
    music.resumeFromMedia()
    setStep('quest')
    setStars(0)
    setKnocks(0)
    setHold(0)
    setMisses(0)
    missRef.current = 0
    setHoho(false)
    setLooked(false)
    setFinalReady(false)
    setRun((r) => r + 1)
    setPhase('play')
  }

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[420px]">
        <h1 className="text-center font-hand text-[40px] font-bold leading-none text-ink">Der Nikolaus war da! 🎅</h1>
        <p className="mt-1 text-center text-[14px] font-semibold text-ink/75">Heute musst du dich durch ein paar Türen kämpfen …</p>

        <div className="relative mt-4 h-[520px] overflow-hidden rounded-[26px] bg-[#141a33] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          {phase === 'start' && (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-white">
              <motion.div className="text-[100px]" animate={{ y: [0, -12, 0], rotate: [-5, 5, -5] }} transition={{ duration: 1.8, repeat: Infinity }}>
                🎅
              </motion.div>
              <p className="font-hand text-[32px] font-bold leading-tight">Nikolaus-Abenteuer</p>
              <div className="space-y-1 text-[13px] font-semibold text-white/80">
                <p>⭐ Finde die 3 verlorenen Sterne</p>
                <p>🚪 Kämpf dich durch 3 Türen</p>
                <p>🎁 … und schau, wer dahinter wartet</p>
              </div>
              <p className="text-[12px] text-white/60">Ton an 🔊</p>
              <motion.button type="button" onClick={start} whileTap={{ scale: 0.94 }} animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.3, repeat: Infinity }} className="btn-accent !text-[24px]">
                Los geht’s! ✨
              </motion.button>
            </div>
          )}

          {phase !== 'start' && !failed && (
            <Suspense fallback={<div className="grid h-full place-items-center font-hand text-[26px] text-white/70">Einen Moment … ❄️</div>}>
              <Nikolaus3D key={run} onEvent={onEvent} onError={() => setFailed(true)} />
            </Suspense>
          )}
          {failed && phase === 'play' && (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
              <div className="text-[80px]">🎅</div>
              <button type="button" onClick={() => setPhase('final')} className="btn-accent !text-[20px]">
                Weiter zur Überraschung
              </button>
            </div>
          )}

          <AnimatePresence>{phase === 'play' && speaking && <Speaking className="absolute right-3 top-3 z-10" />}</AnimatePresence>
          {/* Ho-ho-ho-Sprechblase */}
          <AnimatePresence>
            {phase === 'play' && hoho && (
              <motion.div key="ho" initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: -4 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.3 }} className="absolute left-4 top-6 rounded-[20px] border-[3px] border-[#c8263a] bg-white px-4 py-2 font-hand text-[34px] font-bold text-[#c8263a] shadow-lg">
                Ho ho ho! 🎄
              </motion.div>
            )}
          </AnimatePresence>

          {/* Anleitung */}
          {phase === 'play' && (
            <div className="absolute inset-x-3 bottom-3">
              <AnimatePresence mode="wait">
                {step === 'quest' && (
                  <Hint k="q" icon="⭐" title={`Quest: Finde die 3 goldenen Sterne (${stars}/3)`} text={misses >= 2 ? 'Tipp: Schau auf die Tanne, beim Schneemann und oben am Haus 👀' : 'Der Nikolaus hat sie vor dem Haus verloren – tipp sie an, dann geht das Schloss auf.'}>
                    <div className="mt-1.5 flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.span key={i} animate={i < stars ? { scale: [1, 1.5, 1] } : {}} className={`text-[16px] ${i < stars ? '' : 'opacity-30 grayscale'}`}>
                          ⭐
                        </motion.span>
                      ))}
                    </div>
                  </Hint>
                )}
                {step === 'door1' && <Hint k="d1" icon="🚪" title="Das Schloss leuchtet!" text="Tipp auf die rote Tür mit dem Kranz." />}
                {step === 'knock' && (
                  <Hint k="kn" icon="✊" title={`Klopf, klopf! (${knocks}/3)`} text="Die blaue Tür ist zu – klopf 3× an, indem du draufdrückst." />
                )}
                {step === 'hold' && (
                  <Hint k="ho" icon="💪" title="Die goldene Tür klemmt!" text="Halt den Finger auf der Tür gedrückt, bis sie aufgeht.">
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
                      <div className="h-full rounded-full bg-[#ffd27a] transition-[width] duration-100" style={{ width: `${Math.round(hold * 100)}%` }} />
                    </div>
                  </Hint>
                )}
                {step === 'nikolaus' && <Hint k="nk" icon="🎅" title="Wer ist denn da?!" text="Der Nikolaus persönlich – mit einem ganzen Sack voller Geschenke!" />}
              </AnimatePresence>
            </div>
          )}

          <AnimatePresence>{phase === 'final' && <FinalScene onLook={look} looked={looked} onReplay={replay} ready={finalReady} speaking={speaking} />}</AnimatePresence>
        </div>
      </div>
    </DoorLayout>
  )
}
