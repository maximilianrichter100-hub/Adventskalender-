import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/** Tür 23 – Unser Himmel: Sternenhimmel am Jahrestag + Tageshoroskop. Seite unter public/media/door23/. */
export default function StarsDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-[#02030a]" style={{ top }}>
      <iframe src="./media/door23/kompass.html?v=10" allow="autoplay; microphone; geolocation; accelerometer; gyroscope; magnetometer" title="Wo bin ich" className="block h-full w-full border-0" />
      <button type="button" aria-label="Schließen" onClick={() => navigate('/')} className="absolute right-4 top-[max(14px,env(safe-area-inset-top))] flex h-[38px] w-[38px] items-center justify-center rounded-full bg-white/15 text-white">
        <X className="h-[17px] w-[17px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}
