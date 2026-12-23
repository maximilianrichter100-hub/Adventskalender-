import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { config } from '../config'
import { getDecemberDay } from '../lib/time'
import { isFinaleDone } from '../lib/finale'

const MusicContext = createContext(null)
const TRACKS = config.musicTracks
// Jeden Tag ein anderes Lied: Tag 1 → Lied 1, Tag 2 → Lied 2, Tag 3 → Lied 3, Tag 4 → wieder Lied 1 …
const DAY_START = (() => {
  try {
    const d = getDecemberDay()
    return TRACKS.length ? (Math.max(1, d || 1) - 1) % TRACKS.length : 0
  } catch {
    return 0
  }
})()

/**
 * Echte HTML5-Audio-Wiedergabe der 3 MP3s.
 * Ein einziges <audio>-Element für die ganze App → Musik läuft beim Navigieren weiter.
 * play() wird direkt im Klick-Handler aufgerufen → iOS-Safari-konform.
 */
export function MusicProvider({ children }) {
  const audioRef = useRef(null)
  const [index, setIndex] = useState(DAY_START)
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const resumeAfterMedia = useRef(false)
  const failed = useRef(new Set())
  const fadeTimer = useRef(null)

  if (!audioRef.current && typeof Audio !== 'undefined') {
    const a = new Audio()
    a.preload = 'none'
    a.setAttribute('playsinline', '')
    a.src = TRACKS[DAY_START]?.src || ''
    audioRef.current = a
  }

  const loadTrack = useCallback((i) => {
    const a = audioRef.current
    if (!a || !TRACKS.length) return
    const n = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length
    setIndex(n)
    a.src = TRACKS[n].src
    a.load()
    return n
  }, [])

  const safePlay = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    a.volume = 1
    const p = a.play()
    if (p && p.catch) {
      p.catch(() => {
        // Fehlende Datei oder Autoplay-Sperre: still abfangen
        setPlaying(false)
      })
    }
  }, [])

  useEffect(() => {
    const a = audioRef.current
    if (!a) return
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      const next = loadTrack(index + 1)
      if (next !== undefined) safePlay()
    }
    const onError = () => {
      // Datei fehlt → stumm überspringen, ohne Endlosschleife
      failed.current.add(index)
      setPlaying(false)
      if (failed.current.size >= TRACKS.length) {
        setUnavailable(true)
        return
      }
      if (a.dataset.wantPlay === '1') {
        let n = index
        for (let k = 0; k < TRACKS.length; k++) {
          n = (n + 1) % TRACKS.length
          if (!failed.current.has(n)) break
        }
        loadTrack(n)
        safePlay()
      }
    }
    a.addEventListener('play', onPlay)
    a.addEventListener('pause', onPause)
    a.addEventListener('ended', onEnded)
    a.addEventListener('error', onError)
    return () => {
      a.removeEventListener('play', onPlay)
      a.removeEventListener('pause', onPause)
      a.removeEventListener('ended', onEnded)
      a.removeEventListener('error', onError)
    }
  }, [index, loadTrack, safePlay])

  const play = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    a.dataset.wantPlay = '1'
    clearInterval(fadeTimer.current)
    safePlay()
  }, [safePlay])

  const pause = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    a.dataset.wantPlay = '0'
    clearInterval(fadeTimer.current)
    a.pause()
  }, [])

  const toggle = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    resumeAfterMedia.current = false
    if (a.paused) play()
    else pause()
  }, [play, pause])

  const next = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    const wasPlaying = !a.paused
    loadTrack(index + 1)
    if (wasPlaying || a.dataset.wantPlay === '1') play()
  }, [index, loadTrack, play])

  /** Video/Sprachnachricht startet → Musik pausieren und merken */
  const pauseForMedia = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    if (!a.paused || a.dataset.wantPlay === '1') {
      resumeAfterMedia.current = true
      pause()
    }
  }, [pause])

  /** Beim Verlassen der Türchen-Seite → sanft weiter, falls vorher aktiv */
  const resumeFromMedia = useCallback(() => {
    const a = audioRef.current
    if (!a || !resumeAfterMedia.current) return
    if (isFinaleDone()) {
      resumeAfterMedia.current = false
      return
    }
    resumeAfterMedia.current = false
    a.dataset.wantPlay = '1'
    a.volume = 0
    const p = a.play()
    if (p && p.catch) p.catch(() => setPlaying(false))
    let v = 0
    clearInterval(fadeTimer.current)
    fadeTimer.current = setInterval(() => {
      v = Math.min(1, v + 0.08)
      a.volume = v
      if (v >= 1) clearInterval(fadeTimer.current)
    }, 60)
  }, [])

  const value = useMemo(
    () => ({
      playing,
      index,
      title: TRACKS[index]?.title || '',
      unavailable,
      play,
      pause,
      toggle,
      next,
      pauseForMedia,
      resumeFromMedia,
    }),
    [playing, index, unavailable, play, pause, toggle, next, pauseForMedia, resumeFromMedia],
  )

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
}

export function useMusic() {
  return useContext(MusicContext)
}
