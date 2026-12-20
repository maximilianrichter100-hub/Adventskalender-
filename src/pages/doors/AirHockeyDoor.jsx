import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Tür 20 – Air Hockey: Angelina gegen Maxi. Eigenständige Seite unter public/media/door20/airhockey/
 * (index.html, table.webp, intro.mp4), vollflächig per iframe.
 * Das Spiel hat eigene Musik und Sounds → Kalendermusik solange pausieren.
 */
export default function AirHockeyDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-[#0c1420]" style={{ top }}>
      <iframe src="./media/door20/airhockey/index.html?v=7" title="Air Hockey" allow="autoplay; fullscreen" className="block h-full w-full border-0" />
      <button type="button" aria-label="Schließen" onClick={() => navigate('/')} className="absolute right-2.5 top-[max(10px,env(safe-area-inset-top))] flex h-[42px] w-[42px] items-center justify-center rounded-full bg-white/90 text-[#1c1c1e] shadow-[0_4px_14px_rgba(0,0,0,.2)]">
        <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}
