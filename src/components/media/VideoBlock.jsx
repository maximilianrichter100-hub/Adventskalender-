import { useState } from 'react'
import { Film } from 'lucide-react'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'
import { useMediaExists } from '../../lib/useMediaExists'

/** Hochformat-Video mit sauberem Fallback, pausiert die Hintergrundmusik beim Abspielen */
export default function VideoBlock({ src, hint }) {
  const music = useMusic()
  const [errored, setFailed] = useState(false)
  const exists = useMediaExists(src)
  const failed = errored || exists === false

  if (failed) {
    if (!isTestMode) return null
    return (
      <div className="mx-auto mb-6 flex aspect-[9/16] max-h-[60vh] w-full max-w-[300px] flex-col items-center justify-center gap-3 rounded-[26px] border border-dashed border-white/20 bg-white/5 p-6 text-center text-white/60">
        <Film className="w-8 h-8 text-gold-300/80" />
        <p className="text-sm">{hint}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto mb-6 w-full max-w-[300px] overflow-hidden rounded-[26px] border border-white/15 bg-black shadow-2xl shadow-black/50">
      <video
        className="block aspect-[9/16] w-full max-h-[60vh] object-cover bg-black"
        src={src}
        controls
        playsInline
        preload="metadata"
        onPlay={() => music.pauseForMedia()}
        onError={() => setFailed(true)}
      />
    </div>
  )
}
