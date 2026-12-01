import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin } from 'lucide-react'
import { LOCATIONS } from '../lib/doors'
import MusicPill from '../components/ui/MusicPill'

export default function DoorLayout({ door, children, wide = false }) {
  const navigate = useNavigate()
  const loc = LOCATIONS[door?.locationId]
  return (
    <div className="door-page fixed inset-0 z-50 overflow-y-auto overscroll-contain text-ink">
      <header className="sticky top-0 z-10 border-b-2 border-ink bg-page backdrop-blur-xl pt-[calc(env(safe-area-inset-top)+var(--banner-h))]">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-3 py-2.5">
          <button type="button" onClick={() => navigate('/')} className="paper-pill gap-1.5 !py-1.5 text-[13px] font-bold active:scale-[0.97] transition">
            <ArrowLeft className="w-4 h-4" /> Zurück zur Winterwelt
          </button>
          <div className="ml-auto flex flex-col items-end leading-tight min-w-0">
            <span className="font-hand text-[24px] leading-none font-bold text-accent">Türchen {door?.day}</span>
            {loc && (
              <span className="mt-0.5 inline-flex items-center gap-1 truncate text-[10px] font-medium text-ink/60">
                <MapPin className="w-3 h-3" /> {loc.badge}
              </span>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-2xl px-3 pt-2 flex justify-end">
        <MusicPill paper />
      </div>
      <motion.main initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className={`mx-auto ${wide ? 'max-w-2xl' : 'max-w-lg'} px-4 pb-[calc(env(safe-area-inset-bottom)+40px)] pt-3`}>{children}
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          {door?.day < 24 && <p className="hand text-[22px] text-ink/80">Morgen wartet Türchen {door.day + 1} auf dich ♥</p>}
          <button type="button" onClick={() => navigate('/')} className="btn-accent !text-[22px]">
            Zurück zur Winterwelt
          </button>
        </div>
      </motion.main>
    </div>
  )
}

export function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="mb-5 text-center">
      {eyebrow && <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">{eyebrow}</div>}
      <h1 className="mt-1 font-hand text-[40px] font-bold leading-none">{title}</h1>
      {children && <p className="mt-2 text-[15px] text-ink/75 leading-relaxed">{children}</p>}
    </div>
  )
}
