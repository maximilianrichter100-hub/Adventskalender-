import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Gift, Mic, Pause, Play, Plane, Snowflake } from 'lucide-react'
import DoorLayout, { PageTitle } from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'

// ---------- Ticket / Gutschein / Boarding Pass ----------
export function TicketPage({ door }) {
  const t = door.ticket || {}
  const isFlight = /boarding/i.test(t.label || '')
  return (
    <DoorLayout door={door}>
      <PageTitle eyebrow={`${door.day}. Dezember`} title={door.title} />
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 16 }}
        className="relative overflow-hidden rounded-[26px] bg-[#fdf7ea] text-night-950 shadow-[0_30px_80px_-25px_rgba(245,185,66,0.55)]"
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-[#c43a3a] to-[#8f1f2a] px-5 py-3 text-white">
          <span className="text-[11px] font-bold uppercase tracking-[0.25em]">{t.label || 'Ticket'}</span>
          {isFlight ? <Plane className="h-5 w-5" /> : <Gift className="h-5 w-5" />}
        </div>
        <div className="px-5 pt-5 pb-4">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-night-800/50">Von</div>
              <div className="font-display text-3xl font-bold">{t.from}</div>
            </div>
            <div className="mb-2 flex-1 px-3">
              <div className="relative border-t-2 border-dashed border-night-800/25">
                <Plane className="absolute -top-[11px] left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 bg-[#fdf7ea] text-[#c43a3a]" />
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-night-800/50">Nach</div>
              <div className="font-display text-3xl font-bold">{t.to}</div>
            </div>
          </div>
          <div className="mt-4 text-[17px] font-semibold">{t.detail}</div>
        </div>
        <div className="relative mx-5 border-t-2 border-dashed border-night-800/20">
          <span className="absolute -left-8 -top-3 h-6 w-6 rounded-full bg-night-950" />
          <span className="absolute -right-8 -top-3 h-6 w-6 rounded-full bg-night-950" />
        </div>
        <div className="grid grid-cols-2 gap-3 px-5 py-4 text-[13px]">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-night-800/50">Gültig</div>
            <div className="font-semibold">{t.date}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-night-800/50">Platz</div>
            <div className="font-semibold">{t.seat}</div>
          </div>
        </div>
        <div className="flex h-12 items-end gap-[3px] px-5 pb-4 opacity-80">
          {Array.from({ length: 48 }, (_, i) => (
            <span key={i} className="bg-night-950" style={{ width: (i * 7) % 3 === 0 ? 3 : 1.5, height: `${60 + ((i * 37) % 40)}%` }} />
          ))}
        </div>
      </motion.div>
      {door.text && <p className="mt-6 text-center text-[15px] leading-relaxed text-white/80">{door.text}</p>}
    </DoorLayout>
  )
}

// ---------- Erinnerung: Polaroid + Sprachnachricht ----------
export function MemoryPage({ door }) {
  const [imgOk, setImgOk] = useState(true)
  return (
    <DoorLayout door={door}>
      <PageTitle eyebrow={`${door.day}. Dezember`} title={door.title} />
      <motion.div
        initial={{ opacity: 0, rotate: -8, y: 30 }}
        animate={{ opacity: 1, rotate: -2.5, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        className="mx-auto w-[86%] max-w-[340px] bg-[#fbfaf6] p-3 pb-14 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] relative"
      >
        <div className="aspect-square w-full overflow-hidden bg-gradient-to-br from-night-800 to-[#3a2a4a]">
          {imgOk && door.image ? (
            <img src={door.image} alt={door.caption || door.title} className="h-full w-full object-cover" onError={() => setImgOk(false)} />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/50">
              <Snowflake className="h-10 w-10" />
              <span className="text-[11px]">Foto: {door.image?.replace('./', 'public/') || 'public/media/…'}</span>
            </div>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-3 text-center font-display text-[18px] italic text-night-900">{door.caption}</div>
      </motion.div>
      {door.text && <p className="mt-7 text-center text-[15px] leading-relaxed text-white/80">{door.text}</p>}
      {door.audio && <AudioPlayer src={door.audio} />}
    </DoorLayout>
  )
}

export function AudioPlayer({ src, label = 'Sprachnachricht' }) {
  const music = useMusic()
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [failed, setFailed] = useState(false)

  const toggle = () => {
    const a = ref.current
    if (!a) return
    if (a.paused) {
      music.pauseForMedia()
      a.play().catch(() => setFailed(true))
    } else a.pause()
  }

  return (
    <div className="glass mt-5 flex items-center gap-3 rounded-2xl p-3">
      <audio
        ref={ref}
        src={src}
        preload="metadata"
        onPlay={() => {
          setPlaying(true)
          music.pauseForMedia()
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
        onError={() => setFailed(true)}
      />
      <button type="button" onClick={toggle} disabled={failed} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-400 text-night-950 disabled:opacity-40">
        {playing ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="h-5 w-5 translate-x-0.5" fill="currentColor" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Mic className="h-3.5 w-3.5 text-gold-300" /> {label}
        </div>
        {failed ? (
          <div className="mt-1 text-[11px] text-white/45">Audio folgt ({src.replace('./', 'public/')})</div>
        ) : (
          <div className="mt-2 flex h-6 items-center gap-[2px]">
            {Array.from({ length: 36 }, (_, i) => (
              <span
                key={i}
                className={`w-[3px] rounded-full transition-colors ${i / 36 <= progress ? 'bg-gold-300' : 'bg-white/25'}`}
                style={{ height: `${25 + Math.abs(Math.sin(i * 1.7)) * 75}%` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------- Platzhalter ----------
export function ComingSoonPage({ door }) {
  return (
    <DoorLayout door={door}>
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 12 }}
          className="grid h-28 w-28 place-items-center rounded-[32px] bg-gradient-to-br from-[#c43a3a] to-[#7a1f2a] shadow-[0_20px_60px_-15px_rgba(196,58,58,0.7)]"
        >
          <Gift className="h-14 w-14 text-gold-300" strokeWidth={1.6} />
        </motion.div>
        <div className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300/90">{door.day}. Dezember</div>
        <h1 className="mt-1 font-display text-3xl font-bold">{door.title}</h1>
        <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-white/75">{door.text}</p>
      </div>
    </DoorLayout>
  )
}
