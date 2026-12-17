import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronsRight, Heart } from 'lucide-react'
import { config } from '../../config'
import { SCENES } from './StoryScenes'
import MapIntro from './MapIntro'
import Countdown from './Countdown'
import { isTestMode } from '../../lib/time'

const PAGE_MS = 7000

/**
 * Einstieg: versiegelter Brief → erste Berührung startet die Musik → Brief öffnet sich →
 * kleines Pixi-Buch mit unserer Geschichte → „A little love – just for you.“ → hinein in die Winterwelt.
 */
export default function LetterIntro({ onAccept, onDone }) {
  const [phase, setPhase] = useState('start') // start → map → sealed → opening → story → final → zoom
  const [page, setPage] = useState(0)
  const timer = useRef(null)
  const started = useRef(false)

  const startMusic = () => {
    if (started.current) return
    started.current = true
    onAccept()
  }

  // Musik: sofort versuchen (wo der Browser es erlaubt), sonst bei der allerersten Berührung
  useEffect(() => {
    onAccept()
    const first = () => startMusic()
    window.addEventListener('pointerdown', first, { once: true })
    window.addEventListener('touchstart', first, { once: true })
    return () => {
      window.removeEventListener('pointerdown', first)
      window.removeEventListener('touchstart', first)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const next = () => {
    if (page < SCENES.length - 1) setPage((p) => p + 1)
    else setPhase('final')
  }

  // Seiten blättern automatisch weiter
  useEffect(() => {
    clearTimeout(timer.current)
    if (phase !== 'story') return
    timer.current = setTimeout(next, PAGE_MS)
    return () => clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, page])

  const open = () => {
    startMusic()
    if (phase !== 'sealed') return
    setPhase('opening')
    setTimeout(() => setPhase('story'), 1500)
  }
  const finish = (e) => {
    e?.stopPropagation()
    startMusic()
    setPhase('zoom')
    setTimeout(onDone, 1100)
  }

  const bookOpen = phase === 'story' || phase === 'final' || phase === 'zoom'

  return (
    <motion.div
      className="letter-intro absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'zoom' ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: phase === 'zoom' ? 1 : 0.6, delay: phase === 'zoom' ? 0.2 : 0 }}
      onClick={phase === 'sealed' ? open : undefined}
    >
      <AnimatePresence>
        {phase === 'start' && (
          <motion.button
            key="start"
            type="button"
            className="start-tap"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.5 }}
            onClick={(e) => {
              e.stopPropagation()
              startMusic()
              setPhase('map')
            }}
          >
            <span className="start-heart"><Heart className="h-14 w-14" fill="currentColor" /></span>
            <span className="start-name">Für {config.recipientName} ♥</span>
            <span className="start-cta">Tippen zum Starten 🎵</span>
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>{phase === 'map' && <MapIntro key="map" onDone={() => setPhase((p) => (p === 'map' ? 'sealed' : p))} />}</AnimatePresence>

      <AnimatePresence>
        {!bookOpen && phase !== 'map' && phase !== 'start' && (
          <motion.div
            key="env"
            className="envelope big"
            initial={{ y: 40, opacity: 0, rotate: -4 }}
            animate={phase === 'opening' ? { y: 30, scale: 1.08, rotate: 0, opacity: 1 } : { y: [0, -8, 0], rotate: [-2, 2, -2], opacity: 1 }}
            exit={{ scale: 2.2, opacity: 0, y: -40 }}
            transition={phase === 'opening' ? { duration: 0.6 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="env-back" />
            <motion.div className="env-card" animate={phase === 'opening' ? { y: '-70%' } : { y: '-8%' }} transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
              <div className="env-card-name">{config.recipientName}</div>
            </motion.div>
            <svg className="env-front" viewBox="0 0 240 160" preserveAspectRatio="none" aria-hidden="true">
              <path d="M1 40 L120 108 L239 40 V159 H1 Z" className="env-pocket" />
              <path d="M1 159 L100 96 M239 159 L140 96" className="env-line" />
            </svg>
            <motion.div className="env-flap" animate={{ rotateX: phase === 'opening' ? 180 : 0 }} transition={{ duration: 0.6 }} style={{ zIndex: phase === 'opening' ? 1 : 4 }} />
            <motion.div className="env-seal" animate={phase === 'opening' ? { scale: 0, opacity: 0 } : { scale: [1, 1.12, 1] }} transition={phase === 'opening' ? { duration: 0.25 } : { duration: 1.4, repeat: Infinity }}>
              ♥
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {phase === 'sealed' && (
        <motion.div className="tap-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          <span className="tap-ring" /> antippen
        </motion.div>
      )}

      <AnimatePresence>
        {bookOpen && (
          <motion.div
            key="book"
            className="story-book"
            initial={{ scale: 0.3, opacity: 0, rotate: -6 }}
            animate={phase === 'zoom' ? { scale: 3, opacity: 0 } : { scale: 1, opacity: 1, rotate: 0 }}
            transition={phase === 'zoom' ? { duration: 1 } : { type: 'spring', stiffness: 120, damping: 14 }}
            onClick={phase === 'story' ? next : undefined}
          >
            <AnimatePresence mode="wait">
              {phase === 'story' ? (
                <motion.div
                  key={page}
                  className="story-page"
                  initial={{ rotateY: 95, opacity: 0.4 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: -95, opacity: 0.4 }}
                  transition={{ duration: 0.55, ease: 'easeInOut' }}
                >
                  <svg viewBox="0 0 300 210" className="story-svg">
                    {SCENES[page].render()}
                  </svg>
                  {config.storyPhotos?.[page] ? (
                    <img src={config.storyPhotos[page]} alt="" className={`story-polaroid ${SCENES[page].photoLeft ? 'is-left' : ''}`} onError={(e) => (e.currentTarget.style.display = 'none')} />
                  ) : null}
                  <div className="story-caption">{typeof SCENES[page].caption === 'function' ? SCENES[page].caption() : SCENES[page].caption}</div>
                  <div className="story-num">{page + 1}</div>
                </motion.div>
              ) : (
                <motion.div key="final" className="story-page final" initial={{ rotateY: 95 }} animate={{ rotateY: 0 }} transition={{ duration: 0.55 }}>
                  {config.finalPhoto ? <img src={config.finalPhoto} alt="" className="final-photo" onError={(e) => (e.currentTarget.style.display = 'none')} /> : null}
                  {config.introTitle ? (
                    <h1 className="li-title">
                      {config.introTitle}
                      <br />
                      <em>{config.introTitleAccent}</em>
                    </h1>
                  ) : null}
                  <div className="cd-wrap">
                    <div className="cd-label">bis ich bei dir bin ✈</div>
                    <Countdown />
                  </div>
                  <button type="button" onClick={finish} className="li-button">
                    <Heart className="h-4 w-4" fill="currentColor" /> Kalender öffnen
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {phase !== 'zoom' && (
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={finish}
          className="absolute right-3 z-[60] flex items-center gap-1 rounded-full bg-white/85 px-3.5 py-2 text-[14px] font-bold shadow-[0_2px_10px_rgba(0,0,0,.12)] backdrop-blur"
          style={{ top: `calc(max(12px, env(safe-area-inset-top)) + ${isTestMode ? 44 : 0}px)`, color: 'var(--ink, #3b2f2a)' }}
        >
          Alles überspringen <ChevronsRight className="h-4 w-4" />
        </motion.button>
      )}

      {phase === 'story' && (
        <div className="story-dots">
          {SCENES.map((_, i) => (
            <span key={i} className={i === page ? 'on' : ''} />
          ))}
          <button type="button" className="story-skip" onClick={() => setPhase('final')} aria-label="Überspringen">
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </motion.div>
  )
}
