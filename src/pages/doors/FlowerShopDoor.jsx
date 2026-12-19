import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Tür 19 – Blumenladen. Eigenständige Seite unter public/media/door19/blumenladen/
 * (index.html, styles.css, app.js, assets/ getrennt), vollflächig per iframe.
 * Der Laden hat einen eigenen Plattenspieler → Kalendermusik solange pausieren.
 */
export default function FlowerShopDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-white" style={{ top }}>
      <iframe src="./media/door19/blumenladen/index.html?v=1797667209" title="Blumen für dich" allow="autoplay; fullscreen" className="block h-full w-full border-0" />
      <button
        type="button"
        aria-label="Schließen"
        onClick={() => navigate('/')}
        className="absolute right-2.5 top-[max(8px,env(safe-area-inset-top))] flex h-9 w-9 items-center justify-center rounded-full text-[#1c1c1e] bg-[#f5f5f7]"
      >
        <X className="h-[16px] w-[16px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}
