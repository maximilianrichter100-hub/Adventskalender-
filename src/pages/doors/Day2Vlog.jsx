import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Film, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { useMediaExists } from '../../lib/useMediaExists'

export default function Day2Vlog({ door }) {
  const music = useMusic()
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [errored, setFailed] = useState(false)
  const exists = useMediaExists(door.video)
  const failed = errored || exists === false
  const [showControls, setShowControls] = useState(true)
  const hideTimer = useRef(null)

  const dateLabel = `${door.day}. Dezember`

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      music.pauseForMedia()
      v.play().catch(() => {})
    } else v.pause()
  }

  const poke = () => {
    setShowControls(true)
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setShowControls(false), 2400)
  }

  const seek = (e) => {
    const v = video.current
    if (!v || !v.duration) return
    const r = e.currentTarget.getBoundingClientRect()
    v.currentTime = ((e.clientX - r.left) / r.width) * v.duration
  }

  return (
    <DoorLayout door={door}>
      <div className="mx-auto w-full max-w-[340px]">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[30px] border border-white/15 bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-gold-400/20">
          {failed ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-night-800 to-night-950 p-8 text-center">
              <Film className="w-10 h-10 text-gold-300/80" />
              <p className="text-sm text-white/70">Hier erscheint bald dein Vlog</p>
              <p className="text-[11px] text-white/40">public/media/day2.mp4</p>
            </div>
          ) : (
            <video
              ref={video}
              src={door.video}
              className="absolute inset-0 h-full w-full object-cover"
              playsInline
              preload="metadata"
              muted={muted}
              onClick={() => {
                poke()
                toggle()
              }}
              onPlay={() => {
                setPlaying(true)
                music.pauseForMedia()
                poke()
              }}
              onPause={() => {
                setPlaying(false)
                setShowControls(true)
              }}
              onEnded={() => setPlaying(false)}
              onTimeUpdate={(e) => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
              onError={() => setFailed(true)}
            />
          )}

          {/* Overlays */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
          <div className="pointer-events-none absolute left-3 top-6 flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold tracking-wide">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> {door.badge || 'Daily Vlog • Deutschland'}
            </span>
          </div>
          <div className="pointer-events-none absolute right-3 top-6 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">{dateLabel}</div>

          {!failed && (
            <>
              <AnimatePresence>
                {(showControls || !playing) && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={toggle}
                    className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/20 backdrop-blur-md border border-white/30"
                    aria-label={playing ? 'Pause' : 'Abspielen'}
                  >
                    {playing ? <Pause className="h-7 w-7" fill="white" /> : <Play className="h-7 w-7 translate-x-0.5" fill="white" />}
                  </motion.button>
                )}
              </AnimatePresence>
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-3">
                <button type="button" onClick={toggle} className="icon-btn h-9 w-9 bg-black/40 backdrop-blur" aria-label="Play/Pause">
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <div className="h-6 flex-1 flex items-center cursor-pointer" onClick={seek}>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                    <div className="h-full rounded-full bg-gold-300" style={{ width: `${progress * 100}%` }} />
                  </div>
                </div>
                <button type="button" onClick={() => setMuted((m) => !m)} className="icon-btn h-9 w-9 bg-black/40 backdrop-blur" aria-label="Ton an/aus">
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="mt-5">
          <h1 className="font-display text-2xl font-bold">{door.title}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-white/75">{door.description}</p>
        </div>
      </div>
    </DoorLayout>
  )
}
