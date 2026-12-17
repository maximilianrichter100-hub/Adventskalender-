import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Tür 18 – Liebesbrief, Autoscheibe, Schiebepuzzle, Polaroids (rot/weiß)
 * Eigenständiges Spiel unter public/media/door18/index.html, vollflächig per iframe (unverändert).
 * Das Spiel hat eigene Musik → Kalendermusik solange pausieren.
 */
export default function LoveNoteDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  const src = './media/door18/index.html'
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-white" style={{ top }}>
      <iframe src={src} title="Türchen 18" allow="autoplay; fullscreen" className="block h-full w-full border-0" />
      <button
        type="button"
        aria-label="Schließen"
        onClick={() => navigate('/')}
        className="absolute left-3 top-[max(12px,env(safe-area-inset-top))] flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#E10600] shadow-[0_2px_10px_rgba(0,0,0,.15)]"
      >
        <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}
