import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Maximize } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { sfx, unlockAudio } from './sfx'
import { playSound, unlockSounds } from './sounds'

/**
 * Kleiner Streich: erst „leider kein Türchen heute“, dann Laden … und dann: SPASS! – Ranking-Video
 */
export default function PrankRankingDoor({ door }) {
  const music = useMusic()
  const [phase, setPhase] = useState('tap') // tap → sad → loading → reveal
  const [progress, setProgress] = useState(0)
  const videoRef = useRef(null)
  const video = door.video || './media/day9.mp4'

  const start = () => {
    unlockAudio()
    unlockSounds()
    music.play()
    music.pauseForMedia() // Musik kurz aus, damit der Sound wirkt
    playSound('sad')
    navigator.vibrate?.([200, 100, 200])
    setPhase('sad')
    setTimeout(() => setPhase('loading'), 4200)
  }

  // Ladebalken
  useEffect(() => {
    if (phase !== 'loading') return undefined
    let p = 0
    const id = setInterval(() => {
      p = Math.min(100, p + 3 + Math.random() * 6)
      setProgress(p)
      if (Math.random() < 0.4) sfx.click()
      if (p >= 100) {
        clearInterval(id)
        setTimeout(() => {
          setPhase('reveal')
          playSound('boom')
          setTimeout(() => playSound('sparkle'), 200)
          music.resumeFromMedia()
          navigator.vibrate?.([60, 40, 160])
          const colors = ['#4366c6', '#e3b3c1', '#ffd27a', '#ffffff']
          confetti({ particleCount: 160, spread: 110, origin: { y: 0.45 }, colors })
          setTimeout(() => confetti({ particleCount: 90, spread: 150, startVelocity: 25, origin: { y: 0.35 }, colors }), 400)
        }, 400)
      }
    }, 120)
    return () => clearInterval(id)
  }, [phase, music])

  const fullscreen = () => {
    const v = videoRef.current
    if (!v) return
    music.pauseForMedia()
    v.play().catch(() => {})
    if (v.webkitEnterFullscreen) {
      try {
        v.webkitEnterFullscreen()
        return
      } catch {
        /* weiter */
      }
    }
    v.requestFullscreen?.().catch?.(() => {})
  }

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[420px]">
        <AnimatePresence mode="wait">
          {phase === 'tap' && (
            <motion.div key="tap" exit={{ opacity: 0, scale: 0.95 }} className="flex min-h-[460px] flex-col items-center justify-center gap-5 rounded-[26px] bg-[radial-gradient(circle_at_50%_30%,#2c3458,#141a33_75%)] p-6 text-center text-white shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
              <motion.div className="text-[90px]" animate={{ rotate: [-6, 6, -6], y: [0, -10, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
                🎁
              </motion.div>
              <p className="font-hand text-[32px] font-bold leading-tight">Türchen {door.day}</p>
              <motion.button type="button" onClick={start} whileTap={{ scale: 0.94 }} animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.3, repeat: Infinity }} className="btn-accent !text-[22px]">
                Türchen öffnen 👉
              </motion.button>
              <p className="text-[12px] font-semibold text-white/60">Ton an 🔊</p>
            </motion.div>
          )}

          {phase === 'sad' && (
            <motion.div key="sad" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex min-h-[460px] flex-col items-center justify-center gap-4 rounded-[26px] bg-[#3a3f52] p-6 text-center text-white shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
              <motion.div className="text-[96px]" initial={{ y: -40, rotate: 0 }} animate={{ y: [0, 8, 0], rotate: [0, -8, 8, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>
                😢
              </motion.div>
              <p className="font-hand text-[34px] font-bold leading-tight">Oh nein …</p>
              <p className="text-[16px] font-semibold leading-snug text-white/90">
                Für heute wurde leider noch <b>kein Türchen</b> hochgeladen.
                <br />
                Du musst dich noch gedulden.
              </p>
              <div className="mt-2 flex gap-2 text-[26px]">
                {['🕐', '🕑', '🕒'].map((c, i) => (
                  <motion.span key={c} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}>
                    {c}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'loading' && (
            <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="flex min-h-[460px] flex-col items-center justify-center gap-5 rounded-[26px] bg-[radial-gradient(circle_at_50%_30%,#2c3458,#141a33_75%)] p-6 text-center text-white shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
              <motion.div className="h-16 w-16 rounded-full border-[6px] border-white/20 border-t-[#ffd27a]" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
              <p className="font-hand text-[30px] font-bold leading-tight">Moment … da tut sich was! 👀</p>
              <div className="h-4 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gradient-to-r from-[#e3b3c1] to-[#ffd27a] transition-[width] duration-100" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-[13px] font-bold text-white/70">Türchen wird geladen … {Math.round(progress)} %</p>
            </motion.div>
          )}

          {phase === 'reveal' && (
            <motion.div key="reveal" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }}>
              <motion.div className="text-center" initial={{ scale: 0, rotate: -10 }} animate={{ scale: [0, 1.3, 1], rotate: [-10, 5, 0] }} transition={{ duration: 0.6 }}>
                <div className="font-hand text-[54px] font-bold leading-none text-ink">SPASS! 😜</div>
                <div className="mt-1 text-[16px] font-extrabold text-ink/80">Hier ist dein neues Türchen ♥</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-4">
                <div className="relative overflow-hidden rounded-[22px] border-2 border-ink bg-black shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
                  <video ref={videoRef} src={video} controls playsInline preload="metadata" className="block w-full" onPlay={() => music.pauseForMedia()} onPause={() => music.resumeFromMedia()} onEnded={() => music.resumeFromMedia()} />
                </div>
                <button type="button" onClick={fullscreen} className="btn-accent mt-3 w-full gap-2 !text-[18px]">
                  <Maximize className="h-5 w-5" /> Im Vollbild anschauen
                </button>
                <p className="mt-4 text-center font-hand text-[28px] font-bold text-ink">{door.title || 'Mein Ranking für dich'}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}
