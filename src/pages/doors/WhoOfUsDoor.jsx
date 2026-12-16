import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/**
 * Tür 17 – „Wer von uns beiden?“
 * Eigenständiges Spiel unter public/media/door17/index.html, vollflächig per iframe.
 * Im Testmodus bekommt das Spiel ?test=1 (nur sessionStorage, kein ntfy).
 * Das Spiel hat eigene Musik → Kalendermusik solange pausieren.
 */
export default function WhoOfUsDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  const src = `./media/door17/index.html${isTestMode ? '?test=1' : ''}`
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-[#f2f2f7]" style={{ top }}>
      <iframe src={src} title="Wer von uns beiden?" allow="autoplay; fullscreen" className="block h-full w-full border-0" />
      <button
        type="button"
        aria-label="Schließen"
        onClick={() => navigate('/')}
        className="absolute left-3 top-[max(12px,env(safe-area-inset-top))] flex h-9 w-9 items-center justify-center rounded-full bg-[#e5e5ea] text-black"
      >
        <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}
