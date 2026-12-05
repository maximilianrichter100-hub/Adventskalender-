// Vorlesen per Browser-Sprachausgabe (tiefe, langsame Nikolaus-Stimme)
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null

function pickVoice() {
  if (!synth) return null
  const voices = synth.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('de'))
  return voices.find((v) => /markus|yannick|viktor|martin|hans|stefan|male|mann/i.test(v.name)) || voices[0] || null
}

export function unlockSpeech() {
  if (!synth) return
  try {
    const u = new SpeechSynthesisUtterance(' ')
    u.volume = 0
    synth.speak(u)
  } catch {
    /* ignore */
  }
}

export function say(text, { pitch = 0.45, rate = 0.86 } = {}) {
  if (!synth) return
  try {
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'de-DE'
    const v = pickVoice()
    if (v) u.voice = v
    u.pitch = pitch
    u.rate = rate
    u.volume = 1
    synth.speak(u)
  } catch {
    /* ignore */
  }
}

export function stopSpeech() {
  try {
    synth?.cancel()
  } catch {
    /* ignore */
  }
}
