// Verschlüsselt eine Datei für den Kalender-Tresor.
// Aufruf: node scripts/encrypt.mjs <eingabe> <ausgabe.enc> <code>
// Format: 16 Byte Salt | 12 Byte IV | AES-256-GCM-Ciphertext inkl. Tag (passend zu src/lib/vault.js)
import { readFileSync, writeFileSync } from 'node:fs'
import { webcrypto as crypto } from 'node:crypto'

const [input, output, code] = process.argv.slice(2)
if (!input || !output || !code) {
  console.error('Aufruf: node scripts/encrypt.mjs <eingabe> <ausgabe.enc> <code>')
  process.exit(1)
}
const ITER = 200000
const salt = crypto.getRandomValues(new Uint8Array(16))
const iv = crypto.getRandomValues(new Uint8Array(12))
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey'])
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, readFileSync(input)))
const out = new Uint8Array(16 + 12 + ct.length)
out.set(salt, 0)
out.set(iv, 16)
out.set(ct, 28)
writeFileSync(output, out)
console.log(`verschlüsselt: ${output} (${out.length} Bytes)`)
