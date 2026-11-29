import { Music2, Pause, Play, SkipForward } from 'lucide-react'
import { useMusic } from '../../context/MusicContext'

export default function MusicPill({ className = '' }) {
  const m = useMusic()
  if (!m) return null
  return (
    <div className={`glass flex items-center gap-1 rounded-full pl-1 pr-1 py-1 text-white ${className}`}>
      <button type="button" onClick={m.toggle} className="icon-btn w-8 h-8" aria-label={m.playing ? 'Musik pausieren' : 'Musik abspielen'}>
        {m.playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-[1px]" />}
      </button>
      <div className="flex items-center gap-1.5 min-w-0 max-w-[112px] px-1">
        <Music2 className={`w-3.5 h-3.5 shrink-0 text-gold-300 ${m.playing ? 'animate-bounce-slow' : 'opacity-60'}`} />
        <span className="truncate text-[11px] font-medium text-white/85">{m.unavailable ? 'Keine Musik' : m.title}</span>
      </div>
      <button type="button" onClick={m.next} className="icon-btn w-8 h-8" aria-label="Nächster Song">
        <SkipForward className="w-4 h-4" />
      </button>
    </div>
  )
}
