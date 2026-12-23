import { useEffect, useState } from 'react'
import { RotateCcw, X } from 'lucide-react'
import { clearTestMode, isPreview, isTestMode, simulatedDate } from '../../lib/time'
import { resetAll } from '../../lib/storage'
import { resetFinale } from '../../lib/finale'

export default function DevBanner() {
  const [open, setOpen] = useState(isTestMode)
  useEffect(() => {
    document.documentElement.style.setProperty('--banner-h', open ? '30px' : '0px')
  }, [open])
  if (!open) return null
  const label = [
    isPreview && 'Vorschau: alle Türchen offen',
    simulatedDate && `Simuliertes Datum: ${simulatedDate.split('-').reverse().join('.')}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="fixed top-0 inset-x-0 z-[70] pt-[env(safe-area-inset-top)] bg-fuchsia-600/90 backdrop-blur text-white">
      <div className="flex h-[30px] items-center gap-2 px-3 text-[11px] font-medium">
        <span className="font-bold tracking-wide">TESTMODUS</span>
        <span className="truncate opacity-90 flex-1">{label}</span>
        <button
          type="button"
          onClick={() => {
            resetAll()
            resetFinale()
            window.location.reload()
          }}
          className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 hover:bg-white/30"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
        <button
          type="button"
          onClick={() => {
            clearTestMode()
            window.location.replace(window.location.pathname + '#/')
          }}
          className="rounded-full bg-white/20 px-2 py-0.5 hover:bg-white/30"
        >
          Beenden
        </button>
        <button type="button" onClick={() => setOpen(false)} aria-label="Banner schließen" className="rounded-full p-0.5 hover:bg-white/20">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
