# Angelinas Winterwelt 🎄✈

Ein gezeichneter Adventskalender als Web-App (DE ✈ USA) – Vite + React, läuft auf GitHub Pages und als App auf dem iPhone-Homescreen.

Drei Welten zum Durchwischen: **Angelinas Haus**, **Rockefeller Center** und **Little New York** – mit Schnee, Santa, Lichterketten und Fenstern, die aufklappen.
Welche Tür in welcher Welt liegt, steht in `src/data/doors.json` (`locationId`: `home`, `rockefeller`, `newyork` + `slot` 0–7). Die Positionen der Slots stehen in `src/components/world/slots.js`.

## Lokal testen

```bash
npm install
npm run dev
```

Dann im Browser öffnen:

- `http://localhost:5173/?date=2026-12-03` → simuliert den 3. Dezember (Tag 1–3 offen, ab Tag 4 gesperrt)
- `http://localhost:5173/?preview=true` → alle 24 Türchen entsperrt
- Im Testmodus erscheint oben ein Banner mit „Speicher zurücksetzen“.

## Wo kommen die Dateien hin?

| Datei | Ordner |
|---|---|
| `song1.mp3`, `song2.mp3`, `song3.mp3` | `public/media/music/` |
| `day1.mp4` (Erklärvideo) | `public/media/` |
| `day2.mp4` (Vlog) | `public/media/` |
| Fotos / Sprachnachrichten (z. B. `day4.jpg`, `day4.m4a`) | `public/media/` |

Songtitel, Countdown-Ziel und Tagessprüche: `src/config.js`
Inhalte aller 24 Türchen: `src/data/doors.json`

## Türchen erweitern

Jedes Türchen in `doors.json` hat einen `type`:

| type | Seite |
|---|---|
| `video-scratch` | Video + Rubbellos (Tag 1) |
| `vlog` | Story-/Reels-Vlog (Tag 2) |
| `quiz` | Fullscreen-Quiz (Tag 3) |
| `ticket` | Gutschein / Boarding Pass |
| `memory` | Polaroid + Sprachnachricht |
| `comingsoon` | Platzhalter |

Für eine ganz eigene Seite: neue Datei in `src/pages/doors/` anlegen und in `src/pages/DoorPage.jsx` unter `BY_DAY` eintragen.

## Veröffentlichen

Jeder Push auf `main` baut die App automatisch und stellt sie auf GitHub Pages bereit (`.github/workflows/deploy.yml`).
Einmalig nötig: **Settings → Pages → Source: „GitHub Actions“**.
