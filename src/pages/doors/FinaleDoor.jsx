import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'
import { setFinaleDone } from '../../lib/finale'
import { sfx, unlockAudio } from './sfx'

const SnowGlobe3D = lazy(() => import('./SnowGlobe3D'))
const V = 10

/** Die echte 3D-Schneekugel aus Türchen 5 – als Szene im Rückblick. */
function SnowScene({ onDone }) {
  const [shakeN, setShakeN] = useState(0)
  const [failed, setFailed] = useState(false)
  const [skip, setSkip] = useState(false)
  const last = useRef(0)
  const count = useRef(0)
  const finished = useRef(false)
  const [fin, setFin] = useState(false)
  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    setFin(true)
    sfx.success?.()
    setTimeout(onDone, 1800)
  }, [onDone])
  const shake = useCallback(
    (power = 1.2) => {
      const now = Date.now()
      if (now - last.current < 260) return
      last.current = now
      setShakeN((n) => n + 1)
      sfx.jingle(power)
      navigator.vibrate?.(50)
      count.current += 1
      if (count.current >= 4) finish()
    },
    [finish],
  )
  useEffect(() => {
    unlockAudio()
    let prev = null
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity
      if (!a || a.x == null) return
      if (prev) {
        const d = Math.abs(a.x - prev.x) + Math.abs(a.y - prev.y) + Math.abs(a.z - prev.z)
        if (d > 20) shake(Math.min(1.6, d / 25))
      }
      prev = { x: a.x, y: a.y, z: a.z }
    }
    window.addEventListener('devicemotion', onMotion)
    const t = setTimeout(() => setSkip(true), 14000)
    return () => {
      window.removeEventListener('devicemotion', onMotion)
      clearTimeout(t)
    }
  }, [shake])
  useEffect(() => {
    if (failed) onDone()
  }, [failed, onDone])
  // Wischen = Schütteln
  const sx = useRef(null)
  const dir = useRef(0)
  return (
    <div
      className="absolute inset-0 z-[5] bg-[#0b1226]"
      style={{ touchAction: 'none' }}
      onPointerDown={(e) => (sx.current = e.clientX)}
      onPointerMove={(e) => {
        if (sx.current == null) return
        const dx = e.clientX - sx.current
        if (Math.abs(dx) > 28) {
          const d = Math.sign(dx)
          if (d !== dir.current) {
            dir.current = d
            shake(1.1)
          }
          sx.current = e.clientX
        }
      }}
      onPointerUp={() => (sx.current = null)}
    >
      <div className="pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top)+22px)] z-10 text-center text-white">
        <div className="text-[12px] font-bold uppercase tracking-[.28em] opacity-75">Szene 1</div>
        <div className="mt-1 text-[26px] font-extrabold tracking-tight">Unsere Schneekugel</div>
      </div>
      <Suspense fallback={null}>
        <div className="absolute inset-0">
          <SnowGlobe3D light shakeN={shakeN} goldN={0} open onTap={() => shake(1)} onRotate={() => {}} onError={() => setFailed(true)} />
        </div>
      </Suspense>
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+26px)] z-10 flex justify-center">
        <div className={`rounded-full px-[18px] py-[11px] text-[15px] font-bold shadow-xl ${fin ? 'bg-[#34c759] text-white' : 'bg-white/95 text-black'}`}>
          {fin ? 'Es schneit bei uns' : 'Handy schütteln – oder hin und her wischen'}
        </div>
      </div>
      {skip && !fin && (
        <button type="button" onClick={onDone} className="absolute bottom-[calc(env(safe-area-inset-bottom)+80px)] right-4 z-10 rounded-full bg-white/20 px-4 py-2 text-[14px] font-semibold text-white">
          Weiter
        </button>
      )}
    </div>
  )
}

function useFinaleFrame() {
  const frame = useRef(null)
  const [scene, setScene] = useState(null)
  useEffect(() => {
    const onMsg = (e) => {
      const d = e?.data
      if (!d || typeof d !== 'object') return
      if (d.type === 'finale-done') setFinaleDone()
      if (d.type === 'scene' && d.id === 'snowglobe') {
        frame.current?.contentWindow?.postMessage({ type: 'scene-ack' }, '*')
        setScene('snowglobe')
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])
  const done = useCallback(() => {
    setScene(null)
    frame.current?.contentWindow?.postMessage({ type: 'scene-done' }, '*')
  }, [])
  return { frame, scene, done }
}

/** Tür 24 – Rückblick aller Türchen, danach schaltet sich der Kalender ab und es bleibt nur der Countdown. */
export default function FinaleDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  const { frame, scene, done } = useFinaleFrame()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-black" style={{ top }}>
      <iframe ref={frame} src={`./media/door24/index.html?v=${V}`} allow="autoplay; camera; microphone; accelerometer; gyroscope" title="Das große Finale" className="block h-full w-full border-0" />
      {scene === 'snowglobe' && <SnowScene onDone={done} />}
      <button type="button" aria-label="Schließen" onClick={() => navigate('/')} className="absolute right-4 top-[max(14px,env(safe-area-inset-top))] z-[6] flex h-[38px] w-[38px] items-center justify-center rounded-full bg-white/15 text-white">
        <X className="h-[17px] w-[17px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}

/** Nach dem Finale: statt Winterwelt nur noch der Countdown. */
export function FinaleHome() {
  const music = useMusic()
  const { frame, scene, done } = useFinaleFrame()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[80] bg-black" style={{ top }}>
      <iframe ref={frame} src={`./media/door24/index.html?home=1&v=${V}`} allow="autoplay; camera; microphone; accelerometer; gyroscope" title="Bis ich bei dir bin" className="block h-full w-full border-0" />
      {scene === 'snowglobe' && <SnowScene onDone={done} />}
    </div>
  )
}
