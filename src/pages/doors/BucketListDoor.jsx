import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'

/** Tür 21 – Reise-Bucketlist: Smash or Pass, Ranking, animierter Globus. Eigenständige Seite unter public/media/door21/. */
export default function BucketListDoor() {
  const navigate = useNavigate()
  const music = useMusic()
  useEffect(() => {
    music.pauseForMedia()
    return () => music.resumeFromMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const top = isTestMode ? 44 : 0
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] bg-[#f5f5f7]" style={{ top }}>
      <iframe src="./media/door21/index.html?v=4" allow="autoplay" title="Bucketlist" className="block h-full w-full border-0" />
      <button type="button" aria-label="Schließen" onClick={() => navigate('/')} className="absolute right-4 top-[max(14px,env(safe-area-inset-top))] flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#e8e8ed] text-[#1d1d1f]">
        <X className="h-[17px] w-[17px]" strokeWidth={2.4} />
      </button>
    </div>
  )
}
