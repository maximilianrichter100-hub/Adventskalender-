import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import DoorLayout, { PageTitle } from '../DoorLayout'
import VideoBlock from '../../components/media/VideoBlock'
import ScratchCard from '../../components/media/ScratchCard'
import { load, save } from '../../lib/storage'

export default function Day1VideoScratch({ door }) {
  const key = `scratch.${door.day}`
  const [revealed, setRevealed] = useState(() => load(key, false))
  const s = door.scratch || {}

  return (
    <DoorLayout door={door}>
      <PageTitle eyebrow="1. Dezember" title={door.title} />
      <VideoBlock src={door.video} hint="Hier erscheint dein Erklärvideo day1.mp4" />

      <div className="mb-3 text-center text-[13px] font-medium text-ink/70">Dein erstes Rubbellos ☕</div>
      <ScratchCard
        revealed={revealed}
        height={230}
        onReveal={() => {
          setRevealed(true)
          save(key, true)
        }}
      >
        <motion.div initial={false} animate={revealed ? { scale: [0.96, 1.04, 1] } : {}} transition={{ duration: 0.6 }}>
          <div className="font-hand text-[26px] font-bold leading-tight text-accent">{s.headline}</div>
          <p className="mt-2 text-[14px] leading-relaxed text-ink/80">{s.text}</p>
        </motion.div>
      </ScratchCard>

      {revealed && s.code ? <CodeField code={s.code} /> : null}
    </DoorLayout>
  )
}

function CodeField({ code }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const t = document.createElement('textarea')
      t.value = code
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="paper-card mt-5 flex items-center gap-3 rounded-2xl p-3">
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-[0.2em] text-ink/55">Dein Code</div>
        <div className="truncate font-mono text-lg font-semibold tracking-wider text-accent">{code}</div>
      </div>
      <button type="button" onClick={copy} className="btn-accent !px-4 !py-2.5 text-sm">
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        {copied ? 'Kopiert' : 'Code kopieren'}
      </button>
    </motion.div>
  )
}
