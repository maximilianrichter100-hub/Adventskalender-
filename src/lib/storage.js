const PREFIX = 'nordpol.'

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* Speicher voll oder privat – egal */
  }
}

export function resetAll() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}

// Einmalige Bereinigung alter Stände (z. B. alte Farbwelten aus Tests)
const STORE_VERSION = 3
try {
  if (Number(localStorage.getItem(PREFIX + 'version')) !== STORE_VERSION) {
    ;['theme', 'world'].forEach((k) => localStorage.removeItem(PREFIX + k))
    localStorage.setItem(PREFIX + 'version', String(STORE_VERSION))
  }
} catch {
  /* ignore */
}
