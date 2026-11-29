// Geometrie-Layout der Nordpol-Insel: Stationen, Türchen-Slots, Kamera-Ansichten.
import { DOORS } from '../../lib/doors'

export const ISLAND_RADIUS = 14

export const STATIONS = {
  village: { pos: [0, 0, -3], rotY: 0 },
  postoffice: { pos: [-7.2, 0, 2.2], rotY: 0.55 },
  cinema: { pos: [7.2, 0, 2.2], rotY: -0.55 },
  airport: { pos: [0, 0, 8.4], rotY: 0 },
}

// Abmessungen der Gebäude (lokal)
export const BUILDINGS = {
  village: { w: 5.2, d: 4, h: 3.4, roof: 2.2 },
  postoffice: { w: 3.4, d: 3, h: 3.0, roof: 1.6 },
  cinema: { w: 3.4, d: 3, h: 2.8, roof: 1.5 },
  gate: { w: 2.4, d: 1.8, h: 2.2, roof: 1.0, offset: [3.1, 0, -1.4] },
}

const F = (b) => b.d / 2 + 0.04 // Vorderwand
const N = [0, 0, 1]

// Türchen-Slots je Station (lokale Koordinaten), kind: window | gift | giftBig
export const SLOTS = {
  village: [
    { p: [-1.9, 1.05, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [-0.95, 1.05, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [0.95, 1.05, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [1.9, 1.05, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [-1.9, 2.45, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [-0.65, 2.45, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [0.65, 2.45, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [1.9, 2.45, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [-0.5, 4.05, F(BUILDINGS.village)], n: N, kind: 'window' },
    { p: [0.5, 4.05, F(BUILDINGS.village)], n: N, kind: 'window' },
  ],
  postoffice: [
    { p: [-1.0, 0.95, F(BUILDINGS.postoffice)], n: N, kind: 'window' },
    { p: [1.0, 0.95, F(BUILDINGS.postoffice)], n: N, kind: 'window' },
    { p: [-1.0, 2.15, F(BUILDINGS.postoffice)], n: N, kind: 'window' },
    { p: [0, 2.15, F(BUILDINGS.postoffice)], n: N, kind: 'window' },
    { p: [1.0, 2.15, F(BUILDINGS.postoffice)], n: N, kind: 'window' },
  ],
  cinema: [
    { p: [-1.05, 0.95, F(BUILDINGS.cinema)], n: N, kind: 'window' },
    { p: [1.05, 0.95, F(BUILDINGS.cinema)], n: N, kind: 'window' },
    { p: [-1.05, 2.05, F(BUILDINGS.cinema)], n: N, kind: 'window' },
    { p: [0, 2.05, F(BUILDINGS.cinema)], n: N, kind: 'window' },
    { p: [1.05, 2.05, F(BUILDINGS.cinema)], n: N, kind: 'window' },
  ],
  airport: [
    { p: [3.1 - 0.5, 1.15, -1.4 + F(BUILDINGS.gate)], n: N, kind: 'window' },
    { p: [3.1 + 0.5, 1.15, -1.4 + F(BUILDINGS.gate)], n: N, kind: 'window' },
    { p: [-1.9, 0.3, -1.6], n: N, kind: 'gift' },
    { p: [0.5, 0.5, -1.7], n: N, kind: 'giftBig' },
  ],
}

// ---------- Mathe-Helfer ----------
export function rotY([x, y, z], a) {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [x * c + z * s, y, -x * s + z * c]
}
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k]

export function toWorld(stationId, local) {
  const st = STATIONS[stationId]
  return add(st.pos, rotY(local, st.rotY))
}

// Welt-Positionen aller Türchen
export const DOOR_PLACEMENTS = DOORS.map((door) => {
  const st = STATIONS[door.locationId]
  const slot = SLOTS[door.locationId]?.[door.slot ?? 0] || SLOTS[door.locationId][0]
  return {
    day: door.day,
    door,
    stationId: door.locationId,
    kind: slot.kind,
    pos: toWorld(door.locationId, slot.p),
    normal: rotY(slot.n, st.rotY),
  }
})

export function getPlacement(day) {
  return DOOR_PLACEMENTS.find((p) => p.day === Number(day))
}

// ---------- Kamera-Ansichten ----------
export const VIEWS = {
  intro: { pos: [0, 15, 31], target: [0, 1, 1] },
  overview: { pos: [0, 10, 21], target: [0, 1, 1.5] },
  village: { pos: [0, 4.6, 7.6], target: [0, 2.6, -1.4] },
  postoffice: { pos: toWorld('postoffice', [-2.6, 3.2, 7.6]), target: toWorld('postoffice', [0, 1.6, 0.4]) },
  cinema: { pos: toWorld('cinema', [3.4, 3.2, 7.2]), target: toWorld('cinema', [0, 1.6, 0.4]) },
  airport: { pos: toWorld('airport', [0.6, 4.6, 8.6]), target: toWorld('airport', [0.6, 0.9, -0.6]) },
}

export function doorView(placement, distance = 2.6, lift = 0.35) {
  const { pos, normal } = placement
  const d = placement.kind === 'giftBig' ? distance + 1 : distance
  return {
    pos: add(pos, add(scale(normal, d), [0, lift + (placement.kind !== 'window' ? 0.8 : 0), 0])),
    target: pos,
  }
}
