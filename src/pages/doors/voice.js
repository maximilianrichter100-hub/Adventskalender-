// Echte Nikolaus-Stimme (ElevenLabs-Aufnahmen). Wird beim ersten Tippen freigeschaltet (iPhone).
const FILES = ['./media/voice/nikolaus1.mp3', './media/voice/nikolaus2.mp3', './media/voice/nikolaus3.mp3']
let clips = null
let current = null

export function unlockVoices() {
  if (clips) return
  clips = FILES.map((src) => {
    const a = new Audio(src)
    a.preload = 'auto'
    a.volume = 1
    a.muted = true
    a.play()
      .then(() => {
        a.pause()
        a.currentTime = 0
        a.muted = false
      })
      .catch(() => {
        a.muted = false
      })
    return a
  })
}

export function playVoice(i, { onStart, onEnd } = {}) {
  if (!clips) unlockVoices()
  stopVoice()
  const a = clips[i]
  if (!a) return
  current = a
  a.muted = false
  a.currentTime = 0
  a.onended = () => {
    current = null
    onEnd?.()
  }
  a.play()
    .then(() => onStart?.())
    .catch(() => onEnd?.())
}

export function stopVoice() {
  if (current) {
    current.pause()
    current.currentTime = 0
    current.onended = null
    current = null
  }
}
