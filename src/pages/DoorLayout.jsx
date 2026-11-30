import { useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin } from 'lucide-react'
import { LOCATIONS } from '../lib/doors'
import MusicPill from '../components/ui/MusicPill'

export default function DoorLayout({ door, children, wide = false }) {
  const navigate = useNavigate()
  const loc = LOCATIONS[door?.locationId]
  return (
    <div className="door-page fixed inset-0 z-50 overflow-y-auto overscroll-contain text-white">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-night-950/75 backdrop-blur-xl pt-[calc(env(safe-area-inset-top)+var(--banner-h))]">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-3 py-2.5">
          <button type="button" onClick={() => navigate('/')} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-[13px] font-semibold hover:bg-white/15 active:scale-[0.97] transition">
            <ArrowLeft className="w-4 h-4" /> Zurück zur Winterwelt
          </button>
          <div className="ml-auto flex flex-col items-end leading-tight min-w-0">
            <span className="font-display text-[17px] font-bold text-gold-300">Türchen {door?.day}</span>
            {loc && (
              <span className="mt-0.5 inline-flex items-center gap-1 truncate text-[10px] font-medium text-white/60">
                <MapPin className="w-3 h-3" /> {loc.badge}
              </span>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-2xl px-3 pt-2 flex justify-end">
        <MusicPill />
      </div>
      <main className={`mx-auto ${wide ? 'max-w-2xl' : 'max-w-lg'} px-4 pb-[calc(env(safe-area-inset-bottom)+40px)] pt-3`}>{children}</main>
    </div>
  )
}

export function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="mb-5 text-center">
      {eyebrow && <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300/90">{eyebrow}</div>}
      <h1 className="mt-1 font-display text-[30px] font-bold leading-tight">{title}</h1>
      {children && <p className="mt-2 text-[15px] text-white/75 leading-relaxed">{children}</p>}
    </div>
  )
}
