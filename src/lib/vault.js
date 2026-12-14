/**
 * Kleiner Tresor: Code-Sperre für den Kalender und Entschlüsselung geschützter Dateien.
 * Dateien werden mit scripts/encrypt.mjs verschlüsselt (PBKDF2-SHA256 + AES-256-GCM).
 * Aufbau einer .enc-Datei: 16 Byte Salt | 12 Byte IV | Ciphertext (inkl. Tag)
 */

const CODE_KEY = 'advent-code'
const CODE_HASH = '0e190f399fdd89ed677fbf41a785995a8a229e23f111bd59a5ad37e374ae356e'
export const PBKDF2_ITER = 200000

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function checkCode(code) {
  return (await sha256Hex(`adventskalender:${code}`)) === CODE_HASH
}

export function storedCode() {
  try {
    return localStorage.getItem(CODE_KEY) || ''
  } catch {
    return ''
  }
}

export function rememberCode(code) {
  try {
    localStorage.setItem(CODE_KEY, code)
  } catch {
    /* privat-modus o. ä. */
  }
}

export async function isUnlocked() {
  const c = storedCode()
  return c ? checkCode(c) : false
}

async function deriveKey(code, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: PBKDF2_ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
}

/** Lädt eine .enc-Datei und gibt den entschlüsselten Inhalt als ArrayBuffer zurück. */
export async function decryptUrl(url, code = storedCode() || '0311') {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Laden fehlgeschlagen (${res.status})`)
  const data = new Uint8Array(await res.arrayBuffer())
  const salt = data.slice(0, 16)
  const iv = data.slice(16, 28)
  const key = await deriveKey(code, salt)
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data.slice(28))
}

/** Entschlüsselt eine Datei und liefert eine Blob-URL (zum Aufräumen: URL.revokeObjectURL). */
export async function decryptToBlobUrl(url, type) {
  const buf = await decryptUrl(url)
  return URL.createObjectURL(new Blob([buf], { type }))
}
