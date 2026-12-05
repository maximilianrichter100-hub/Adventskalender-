// Kleine Sound-Effekte, komplett per WebAudio erzeugt (keine Dateien nötig)
let ctx = null
let master = null
let verb = null

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)
    // einfacher Hall: Delay mit Feedback
    const d = ctx.createDelay()
    d.delayTime.value = 0.16
    const fb = ctx.createGain()
    fb.gain.value = 0.32
    const wet = ctx.createGain()
    wet.gain.value = 0.35
    d.connect(fb).connect(d)
    d.connect(wet).connect(master)
    verb = d
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function unlockAudio() {
  // iPhone: Töne auch bei Lautlos-Schalter abspielen
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'
  } catch {
    /* ignore */
  }
  const c = ac()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  g.gain.value = 0
  o.connect(g).connect(master)
  o.start()
  o.stop(c.currentTime + 0.02)
}

function tone(freq, t0, dur, { type = 'sine', vol = 0.25, attack = 0.005, toVerb = true } = {}) {
  const c = ac()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(vol, t0 + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(master)
  if (toVerb) g.connect(verb)
  o.start(t0)
  o.stop(t0 + dur + 0.05)
}

function noise(t0, dur, { vol = 0.3, f = 2000, q = 1, type = 'bandpass', sweepTo = null } = {}) {
  const c = ac()
  if (!c) return
  const len = Math.ceil(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const fl = c.createBiquadFilter()
  fl.type = type
  fl.frequency.setValueAtTime(f, t0)
  if (sweepTo) fl.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur)
  fl.Q.value = q
  const g = c.createGain()
  g.gain.setValueAtTime(vol, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(fl).connect(g).connect(master)
  src.start(t0)
}

const now = () => (ac() ? ctx.currentTime : 0)

// Glöckchen-Klang (Grundton + Obertöne)
function bell(freq, t0, vol = 0.18) {
  tone(freq, t0, 1.4, { vol })
  tone(freq * 2.76, t0, 0.6, { vol: vol * 0.35 })
  tone(freq * 5.4, t0, 0.25, { vol: vol * 0.15 })
}

// tiefer Wumms
function boomAt(t) {
  const c = ac()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(140, t)
  o.frequency.exponentialRampToValueAtTime(38, t + 0.6)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.7, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 1)
  noise(t, 0.35, { vol: 0.35, f: 500, q: 0.6, type: 'lowpass' })
}

// warmer Chor-/Streicher-Akkord
function padAt(freqs, t, dur, vol = 0.05) {
  const c = ac()
  if (!c) return
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 1400
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.6)
  g.gain.setValueAtTime(vol, t + dur - 1)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  lp.connect(g).connect(master)
  g.connect(verb)
  for (const f of freqs) {
    for (const det of [-6, 6]) {
      const o = c.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = f
      o.detune.value = det
      o.connect(lp)
      o.start(t)
      o.stop(t + dur + 0.1)
    }
  }
}

export const sfx = {
  // „Klopf“ auf Holz
  knock() {
    const t = now()
    noise(t, 0.07, { vol: 1.0, f: 320, q: 1.5, type: 'lowpass' })
    noise(t, 0.03, { vol: 0.5, f: 2200, q: 2 })
    tone(95, t, 0.16, { vol: 0.45, toVerb: false })
    tone(210, t, 0.09, { type: 'triangle', vol: 0.25, toVerb: false })
  },
  // „Klick, klick, klick“
  clicks(n = 3) {
    const t = now()
    for (let i = 0; i < n; i++) {
      noise(t + i * 0.09, 0.025, { vol: 0.6, f: 4200, q: 4 })
      tone(2400, t + i * 0.09, 0.03, { type: 'square', vol: 0.06, toVerb: false })
    }
  },
  creak() {
    const c = ac()
    if (!c) return
    const t = now()
    const o = c.createOscillator()
    const g = c.createGain()
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 900
    bp.Q.value = 6
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(70, t)
    o.frequency.linearRampToValueAtTime(140, t + 0.5)
    o.frequency.linearRampToValueAtTime(95, t + 0.9)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.18, t + 0.1)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1)
    o.connect(bp).connect(g).connect(master)
    o.start(t)
    o.stop(t + 1.05)
  },
  // „Ho ho ho“ – drei tiefe, gesungene Silben
  hoho() {
    const c = ac()
    if (!c) return
    const t0 = now()
    ;[0, 0.42, 0.84].forEach((d, i) => {
      const t = t0 + d
      const f = [146, 130, 110][i]
      const g = c.createGain()
      const lp = c.createBiquadFilter()
      lp.type = 'bandpass'
      lp.frequency.value = 520
      lp.Q.value = 1.4
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.5, t + 0.05)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36)
      lp.connect(g).connect(master)
      g.connect(verb)
      for (const det of [-8, 0, 8]) {
        const o = c.createOscillator()
        o.type = 'sawtooth'
        o.frequency.setValueAtTime(f * 1.06, t)
        o.frequency.exponentialRampToValueAtTime(f, t + 0.3)
        o.detune.value = det
        o.connect(lp)
        o.start(t)
        o.stop(t + 0.4)
      }
      noise(t, 0.08, { vol: 0.12, f: 1200, q: 1 })
    })
  },
  collect(n = 0) {
    const t = now()
    ;[784, 988, 1175, 1568].slice(0, 2 + n).forEach((f, i) => bell(f * (1 + n * 0.12), t + i * 0.06, 0.12))
  },
  // Spannung: anschwellendes Rauschen + Tremolo-Ton
  rumble(dur = 0.55) {
    const t = now()
    noise(t, dur, { vol: 0.22, f: 200, q: 0.8, sweepTo: 2400 })
    for (let i = 0; i < 8; i++) tone(392 + i * 40, t + i * (dur / 8), 0.12, { type: 'triangle', vol: 0.04 + i * 0.01 })
  },
  boom() {
    boomAt(now())
  },
  // Großes Finale beim Erscheinen der Kugel
  reveal() {
    const t = now()
    padAt([261.6, 329.6, 392, 523.2], t, 3.2, 0.045)
    ;[1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => bell(f, t + 0.2 + i * 0.08, 0.1))
    ;[523, 659, 784].forEach((f, i) => bell(f, t + 0.9 + i * 0.15, 0.12))
  },
  click() {
    const t = now()
    noise(t, 0.04, { vol: 0.25, f: 3500, q: 2 })
  },
  rustle() {
    const t = now()
    noise(t, 0.25, { vol: 0.12, f: 1800, q: 0.8 })
  },
  pop() {
    const t = now()
    noise(t, 0.08, { vol: 0.5, f: 900, q: 1.5 })
    tone(520, t, 0.12, { type: 'triangle', vol: 0.2, toVerb: false })
  },
  whoosh() {
    const t = now()
    noise(t, 0.9, { vol: 0.25, f: 300, q: 0.7, sweepTo: 4000 })
  },
  // magisches Auftauchen: aufsteigendes Glockenspiel
  magic() {
    const t = now()
    ;[523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => bell(f, t + i * 0.09, 0.14))
    tone(261, t, 2.2, { type: 'sine', vol: 0.12 })
    tone(392, t + 0.05, 2.2, { type: 'sine', vol: 0.08 })
  },
  // Schütteln: Schellen + Rauschen
  jingle(power = 1) {
    const t = now()
    noise(t, 0.5, { vol: 0.18 * power, f: 6000, q: 0.6, type: 'highpass' })
    for (let i = 0; i < 9; i++) {
      const tt = t + i * 0.055 + Math.random() * 0.02
      tone(2600 + Math.random() * 2200, tt, 0.18, { type: 'triangle', vol: 0.07 * power })
      tone(4100 + Math.random() * 1800, tt, 0.12, { vol: 0.05 * power })
    }
  },
  sparkle() {
    const t = now()
    ;[1568, 2093, 2637, 3136, 2637, 3520].forEach((f, i) => bell(f, t + i * 0.06, 0.08))
  },
  lightOn() {
    const t = now()
    noise(t, 0.03, { vol: 0.3, f: 3000, q: 3 })
    bell(880, t + 0.03, 0.1)
    bell(1320, t + 0.1, 0.08)
  },
  lightOff() {
    const t = now()
    noise(t, 0.03, { vol: 0.3, f: 2500, q: 3 })
    tone(330, t + 0.02, 0.4, { vol: 0.1 })
  },
  success() {
    const t = now()
    ;[784, 988, 1175, 1568].forEach((f, i) => bell(f, t + i * 0.12, 0.13))
    ;[392, 494, 587].forEach((f) => tone(f, t + 0.36, 1.6, { vol: 0.06 }))
  },
}
