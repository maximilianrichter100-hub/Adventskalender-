// Echte Nikolaus-Stimme. EIN Audio-Element für alle Sätze: wird beim ersten Tippen
// freigeschaltet und kann danach jeden Satz abspielen (zuverlässig auf dem iPhone).
const FILES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `./media/voice/nikolaus${n}.mp3`)
let el = null
let onEndCb = null
let hooks = {}
let resumeTimer = null
let currentIdx = -1
/** Musik-Steuerung: Musik aus, solange der Nikolaus spricht */
export function setVoiceHooks(h) {
  hooks = h || {}
}
export function isSpeaking() {
  return !!el && !el.paused && !el.ended
}

function ensure() {
  if (el) return el
  el = new Audio()
  el.preload = 'auto'
  el.setAttribute('playsinline', '')
  el.addEventListener('playing', () => {
    clearTimeout(resumeTimer)
    hooks.onSpeak?.()
  })
  const silent = () => {
    clearTimeout(resumeTimer)
    resumeTimer = setTimeout(() => {
      if (!isSpeaking()) hooks.onSilent?.()
    }, 500)
  }
  el.addEventListener('pause', silent)
  el.addEventListener('ended', silent)
  el.addEventListener('ended', () => hooks.onEnded?.(currentIdx))
  el.addEventListener('ended', () => {
    const cb = onEndCb
    onEndCb = null
    if (queueList.length) {
      const q = queueList.shift()
      playVoice(q.i, { onStart: q.onStart, onEnd: q.onEnd, fromQueue: true })
      return
    }
    cb?.()
  })
  // Dateien vorladen (Browser-Cache)
  FILES.forEach((f) => fetch(f).catch(() => {}))
  return el
}

/** Muss direkt im Tipp-Handler aufgerufen werden. Spielt optional gleich Satz i ab. */
export function unlockVoices(first = null) {
  const a = ensure()
  if (first != null) {
    a.src = FILES[first]
    a.play().catch(() => {})
  } else {
    a.src = FILES[0]
    a.muted = true
    a.play()
      .then(() => {
        a.pause()
        a.muted = false
      })
      .catch(() => (a.muted = false))
  }
}

const queueList = []
export function playVoice(i, { onStart, onEnd, queue = false, fromQueue = false } = {}) {
  const a = ensure()
  // läuft gerade ein Satz? Dann hinten anstellen statt abschneiden
  if (queue && !a.paused && !a.ended) {
    if (!queueList.some((q) => q.i === i)) queueList.push({ i, onStart, onEnd })
    return
  }
  if (!queue && !fromQueue) queueList.length = 0
  const prev = onEndCb
  onEndCb = null
  prev?.()
  a.pause()
  a.muted = false
  a.src = FILES[i]
  a.currentTime = 0
  onEndCb = onEnd || null
  currentIdx = i
  a.play()
    .then(() => onStart?.())
    .catch(() => {
      const cb = onEndCb
      onEndCb = null
      cb?.()
    })
}

export function stopVoice() {
  if (!el) return
  const cb = onEndCb
  onEndCb = null
  el.pause()
  cb?.()
}
