import { config } from '../config'

// ---------- Testmodus (URL-Parameter) ----------
// Funktioniert sowohl als ?preview=true#/ als auch als #/?preview=true.
// Einmal erkannt, bleibt der Modus für die Sitzung aktiv (sessionStorage).

const SESSION_KEY = 'nordpol.testmode'

function readParams() {
  const out = {}
  const sources = [window.location.search]
  const hash = window.location.hash || ''
  const qi = hash.indexOf('?')
  if (qi >= 0) sources.push(hash.slice(qi))
  for (const s of sources) {
    const p = new URLSearchParams(s)
    if (p.has('preview')) out.preview = p.get('preview') !== 'false'
    if (p.has('date')) out.date = p.get('date')
  }
  return out
}

function initTestMode() {
  let stored = {}
  try {
    stored = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '{}')
  } catch {
    stored = {}
  }
  const fromUrl = readParams()
  const merged = { ...stored, ...fromUrl }
  if (merged.date && !/^\d{4}-\d{2}-\d{2}$/.test(merged.date)) delete merged.date
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(merged))
  } catch {
    /* ignore */
  }
  return merged
}

export const testMode = initTestMode()
export const isPreview = !!testMode.preview
export const simulatedDate = testMode.date || null
export const isTestMode = isPreview || !!simulatedDate

// Neues ?date= / ?preview= im Hash → neu laden, damit es sofort greift
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    const p = readParams()
    if (('date' in p && p.date !== testMode.date) || ('preview' in p && p.preview !== !!testMode.preview)) {
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...testMode, ...p }))
      } catch {
        /* ignore */
      }
      window.location.reload()
    }
  })
}

export function clearTestMode() {
  try {
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    /* ignore */
  }
}

// ---------- Zeit ----------

/** Aktuelle (ggf. simulierte) lokale Zeit. Bei ?date= wird das Datum ersetzt, die Uhrzeit läuft echt weiter. */
/** Aktuelle Uhrzeit in der eingestellten Zeitzone (z. B. New York) als „Wanduhr“-Datum */
function zonedNow() {
  const d = new Date()
  if (!config.timeZone) return d
  try {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone: config.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
        .formatToParts(d)
        .map((x) => [x.type, x.value]),
    )
    return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  } catch {
    return d
  }
}

export function getNow() {
  const real = zonedNow()
  if (!simulatedDate) return real
  const [y, m, d] = simulatedDate.split('-').map(Number)
  return new Date(y, m - 1, d, real.getHours(), real.getMinutes(), real.getSeconds())
}

/** 0 = vor Dezember, 1–31 = Dezembertag, 32 = nach Dezember des Kalenderjahres */
export function getDecemberDay(now = getNow()) {
  const y = config.year
  if (now.getFullYear() < y || (now.getFullYear() === y && now.getMonth() < 11)) return 0
  if (now.getFullYear() > y) return 32
  return now.getDate()
}

export function isDoorUnlocked(day, now = getNow()) {
  if (isPreview) return true
  return getDecemberDay(now) >= day
}

/** Ganze Kalendertage bis zum Türchen-Tag */
export function daysUntilDoor(day, now = getNow()) {
  const target = new Date(config.year, 11, day)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((target - today) / 86400000))
}

export function getReunionDate() {
  const [datePart, timePart = '00:00:00'] = config.reunionDate.split('T')
  const [y, m, d] = datePart.split('-').map(Number)
  const [hh, mm, ss = 0] = timePart.split(':').map(Number)
  return new Date(y, m - 1, d, hh, mm, ss)
}

export function getCountdown(now = getNow()) {
  const diff = Math.max(0, getReunionDate() - now)
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return { diff, days, hours, minutes, seconds, done: diff === 0 }
}

/** Reise-Fortschritt 0..1 vom 1. Dezember bis zum Wiedersehen */
export function getTripProgress(now = getNow()) {
  const start = new Date(config.year, 11, 1)
  const end = getReunionDate()
  return Math.min(1, Math.max(0, (now - start) / (end - start)))
}

export function getDailyMessage(now = getNow()) {
  const d = getDecemberDay(now)
  const msgs = config.dailyMessages
  if (d === 0) return 'Bald öffnet sich das erste Türchen – ich freu mich schon auf dich.'
  if (d > msgs.length) return msgs[msgs.length - 1]
  return msgs[d - 1]
}

export function formatToday(now = getNow()) {
  const d = getDecemberDay(now)
  if (d >= 1 && d <= 31) return `${d}. Dezember`
  return now.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })
}
