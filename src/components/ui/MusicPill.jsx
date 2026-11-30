import { Music2, Pause, Play, SkipForward } from 'lucide-react'
import { useMusic } from '../../context/MusicContext'

export default function MusicPill({ className = '', paper = false }) {
  const m = useMusic()
  if (!m) return null
  const base = paper ? 'paper-pill !px-1 !py-1' : 'glass rounded-full pl-1 pr-1 py-1 text-white'
  const btn = paper ? 'paper-icon-btn !w-8 !h-8 !border-0' : 'icon-btn w-8 h-8'
  return (
    <div className={`${base} flex items-center gap-1 ${className}`}>
      <button type="button" onClick={m.toggle} className={btn} aria-label={m.playing ? 'Musik pausieren' : 'Musik abspielen'}>
        {m.playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-[1px]" />}
      </button>
      <div className="flex items-center gap-1.5 min-w-0 max-w-[112px] px-1">
        <Music2 className={`w-3.5 h-3.5 shrink-0 ${paper ? '' : 'text-gold-300'} ${m.playing ? 'animate-bounce-slow' : 'opacity-60'}`} />
        <span className={`truncate text-[11px] font-semibold ${paper ? '' : 'text-white/85'}`}>{m.unavailable ? 'Keine Musik' : m.title}</span>
      </div>
      <button type="button" onClick={m.next} className={btn} aria-label="Nächster Song">
        <SkipForward className="w-4 h-4" />
      </button>
    </div>
  )
}
