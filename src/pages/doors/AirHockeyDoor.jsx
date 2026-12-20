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
    <div className="fixed inset-x-0 bottom-0 z-[70] flex flex-col bg-white" style={{ top }}>
      <div className="flex h-11 shrink-0 items-center justify-between px-3 pt-[env(safe-area-inset-top)]">
        <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#8e8e93]">Türchen 20</span>
        <button type="button" aria-label="Schließen" onClick={() => navigate('/')} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1c1c1e]">
          <X className="h-[16px] w-[16px]" strokeWidth={2.4} />
        </button>
      </div>
      <iframe src="./media/door20/airhockey/index.html?v=1" title="Air Hockey" allow="autoplay; fullscreen" className="block min-h-0 w-full flex-1 border-0" />
    </div>
  )
}
