import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'
import { setFinaleDone } from '../../lib/finale'

const V = 3

/** Tür 24 – Rückblick aller Türchen, danach schaltet sich der Kalender ab und es bleibt nur der Countdown. */
export default function FinaleDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    const onMsg = (e) => {
      if (e?.data?.type === 'finale-done') {
        setFinaleDone()
        navigate('/')
      }
    }
    window.addEventListener('message', onMsg)
    return () => {
      window.removeEventListener('message', onMsg)
      music.resumeFromMedia()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-black" style={{ top }}>
      <iframe src={`./media/door24/index.html?v=${V}`} allow="autoplay; camera; microphone" title="Das große Finale" className="block h-full w-full border-0" />
      <button type="button" aria-label="Schließen" onClick={() => navigate('/')} className="absolute right-4 top-[max(14px,env(safe-area-inset-top))] flex h-[38px] w-[38px] items-center justify-center rounded-full bg-white/15 text-white">
        <X className="h-[17px] w-[17px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}

/** Nach dem Finale: statt Winterwelt nur noch der Countdown. */
export function FinaleHome() {
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[80] bg-black" style={{ top }}>
      <iframe src={`./media/door24/index.html?home=1&v=${V}`} allow="autoplay" title="Bis ich bei dir bin" className="block h-full w-full border-0" />
    </div>
  )
}
