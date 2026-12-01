import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Smartphone } from 'lucide-react'
import DoorLayout, { PageTitle } from '../DoorLayout'
import VideoBlock from '../../components/media/VideoBlock'
import ScratchCard from '../../components/media/ScratchCard'
import { load, save } from '../../lib/storage'
import { celebrate } from '../../lib/confetti'

/** Erkennt Schütteln über den Bewegungssensor */
function useShake(active, onShake) {
  const cb = useRef(onShake)
  cb.current = onShake
  useEffect(() => {
    if (!active) return
    let last = null
    let hits = []
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity
      if (!a) return
      if (last) {
        const delta = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z)
        if (delta > 22) {
          const now = Date.now()
          hits = [...hits.filter((t) => now - t < 1200), now]
          if (hits.length >= 3) {
            hits = []
            cb.current()
          }
        }
      }
      last = { x: a.x || 0, y: a.y || 0, z: a.z || 0 }
    }
    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [active])
}

export default function Day1VideoScratch({ door }) {
  const key = `scratch.${door.day}`
  const shakeKey = `shake.${door.day}`
  const [revealed, setRevealed] = useState(() => load(key, false))
  const [shaken, setShaken] = useState(() => load(shakeKey, false))
  const [sensorOn, setSensorOn] = useState(false)
  const [fallback, setFallback] = useState(false)
  const scratchRef = useRef(null)
  const s = door.scratch || {}
  const v = door.voucher || {}

  const finish = () => {
    if (shaken) return
    setShaken(true)
    save(shakeKey, true)
    if (navigator.vibrate) navigator.vibrate([80, 40, 120])
    celebrate()
  }
  useShake(revealed && !shaken && sensorOn, finish)

  const enableSensor = async () => {
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        const r = await DeviceMotionEvent.requestPermission()
        if (r !== 'granted') return setFallback(true)
      }
      setSensorOn(true)
      setTimeout(() => setFallback(true), 8000) // falls der Sensor nichts liefert
    } catch {
      setFallback(true)
    }
  }

  return (
    <DoorLayout door={door}>
      <PageTitle eyebrow="1. Dezember" title={door.title} />
      {door.intro && <p className="mb-5 text-center text-[15px] font-semibold leading-snug text-ink/80">{door.intro}</p>}
      <VideoBlock src={door.video} hint="Hier erscheint dein Erklärvideo day1.mp4" />

      <button
        type="button"
        className="scroll-hint"
        onClick={() => scratchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
      >
        darunter wartet noch was
        <ChevronDown className="w-5 h-5" />
      </button>

      <div ref={scratchRef} className="mt-8">
        <AnimatePresence mode="wait">
          {!shaken ? (
            <motion.div key="scratch" exit={{ rotateY: 90, opacity: 0 }} transition={{ duration: 0.4 }}>
              <div className="mb-3 text-center text-[13px] font-bold text-ink/70">Dein erstes Rubbellos ♥</div>
              <ScratchCard
                revealed={revealed}
                height={230}
                onReveal={() => {
                  setRevealed(true)
                  save(key, true)
                }}
              >
                <motion.div className={revealed ? 'shake-me' : ''}>
                  <div className="font-hand text-[30px] font-bold leading-tight text-accent">{s.headline}</div>
                  <p className="mt-1 font-hand text-[26px] leading-tight text-ink">{s.text}</p>
                  <Smartphone className="mx-auto mt-2 h-8 w-8 text-ink phone-wiggle" />
                </motion.div>
              </ScratchCard>
              {revealed && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex flex-col items-center gap-2">
                  {!sensorOn && (
                    <>
                      <button type="button" onClick={enableSensor} className="btn-accent !text-[22px]">
                        📱 Schütteln
                      </button>
                      <p className="text-center text-[12px] font-bold text-ink/60">Danach „Erlauben“ tippen</p>
                    </>
                  )}
                  {sensorOn && (
                    <motion.p animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 0.4, repeat: Infinity }} className="font-hand text-[30px] font-bold text-accent">
                      Jetzt schütteln! 📳
                    </motion.p>
                  )}
                  {fallback && (
                    <button type="button" onClick={finish} className="text-[12px] font-bold text-ink/60 underline underline-offset-2">
                      Schütteln klappt nicht? Hier tippen
                    </button>
                  )}
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="voucher"
              initial={{ rotateY: -90, opacity: 0, scale: 0.9 }}
              animate={{ rotateY: 0, opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 140, damping: 14 }}
              className="voucher"
            >
              <div className="voucher-label">Gutschein</div>
              <div className="font-hand text-[34px] font-bold leading-tight text-accent">{v.title}</div>
              <p className="mt-2 text-[15px] font-semibold leading-snug text-ink/85">{v.text}</p>
              <div className="voucher-stamp">einlösbar per Snap 📸</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}
