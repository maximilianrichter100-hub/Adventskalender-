import { useState } from 'react'
import { motion } from 'framer-motion'
import { Gift } from 'lucide-react'
import { config } from '../../config'
import { useNow } from '../../lib/useNow'
import { getCountdown } from '../../lib/time'

/**
 * Einstieg wie ein Brief: elegante Karte, „Geschenk annehmen“ → Brief öffnet sich,
 * die Karte kommt heraus, man fliegt hinein in die Winterwelt.
 */
export default function LetterIntro({ onAccept, onDone }) {
  const [phase, setPhase] = useState('idle') // idle → opening → card → zoom
  const now = useNow(30000)
  const cd = getCountdown(now)

  const accept = () => {
    if (phase !== 'idle') return
    onAccept() // Musik direkt im Klick starten (iOS)
    setPhase('opening')
    setTimeout(() => setPhase('card'), 750)
    setTimeout(() => setPhase('zoom'), 1700)
    setTimeout(onDone, 2650)
  }
  const skip = () => {
    onAccept()
    onDone()
  }

  const textHidden = phase !== 'idle'

  return (
    <motion.div
      className="letter-intro absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden px-7 pt-[calc(env(safe-area-inset-top)+var(--banner-h)+12px)] pb-[calc(env(safe-area-inset-bottom)+16px)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'zoom' ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: phase === 'zoom' ? 0.9 : 0.6, delay: phase === 'zoom' ? 0.25 : 0 }}
    >
      <motion.div animate={{ opacity: textHidden ? 0 : 1, y: textHidden ? -10 : 0 }} transition={{ duration: 0.4 }} className="li-eyebrow">
        Ein Geschenk von {config.senderName}
      </motion.div>

      {/* Briefumschlag */}
      <motion.div
        className="envelope"
        animate={
          phase === 'zoom'
            ? { y: 40, scale: 1.1, opacity: 0 }
            : phase === 'idle'
              ? { y: 0, scale: 1 }
              : { y: 60, scale: 1.12 }
        }
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="env-back" />
        <motion.div
          className="env-card"
          animate={
            phase === 'zoom'
              ? { y: '-120%', scale: 7, opacity: 0 }
              : phase === 'card'
                ? { y: '-78%', scale: 1.05 }
                : { y: '-22%', scale: 1 }
          }
          transition={{ duration: phase === 'zoom' ? 1.1 : 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="env-card-name">{config.recipientName}</div>
          <div className="env-card-sub">Für dich</div>
        </motion.div>
        <svg className="env-front" viewBox="0 0 240 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M1 40 L120 108 L239 40 V159 H1 Z" className="env-pocket" />
          <path d="M1 159 L100 96 M239 159 L140 96" className="env-line" />
        </svg>
        <motion.div
          className="env-flap"
          initial={false}
          animate={{ rotateX: phase === 'idle' ? 0 : 180 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
          style={{ zIndex: phase === 'idle' ? 4 : 1 }}
        />
        <motion.div className="env-seal" animate={{ scale: phase === 'idle' ? 1 : 0, opacity: phase === 'idle' ? 1 : 0 }} transition={{ duration: 0.3 }}>
          ♥
        </motion.div>
      </motion.div>

      <motion.div animate={{ opacity: textHidden ? 0 : 1, y: textHidden ? 12 : 0 }} transition={{ duration: 0.4 }} className="flex flex-col items-center text-center">
        <h1 className="li-title">
          {config.introTitle}
          <br />
          <em>{config.introTitleAccent}</em>
        </h1>
        <p className="li-sub">24 Überraschungen für {config.recipientName}</p>
        <p className="li-small">Jeden Tag um 0:00 Uhr wartet eine neue Überraschung (deine Ortszeit)</p>
        <button type="button" onClick={accept} className="li-button">
          <Gift className="h-4 w-4" strokeWidth={2.2} /> Geschenk annehmen
        </button>
        <button type="button" onClick={skip} className="li-skip">
          Animation überspringen
        </button>
        {!cd.done && <p className="li-small mt-5">Noch {cd.days} Tage, bis wir uns sehen ✈</p>}
      </motion.div>

      <motion.div animate={{ opacity: textHidden ? 0 : 1 }} className="li-made">
        Mit Liebe gemacht von {config.senderName}
      </motion.div>
    </motion.div>
  )
}
