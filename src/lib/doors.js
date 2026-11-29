import doors from '../data/doors.json'

export const DOORS = [...doors].sort((a, b) => a.day - b.day)

export function getDoor(day) {
  return DOORS.find((d) => d.day === Number(day)) || null
}

export const LOCATIONS = {
  village: { id: 'village', name: 'Haupthaus', short: 'Haus', badge: 'Haupthaus „Angelina“' },
  postoffice: { id: 'postoffice', name: 'Café & Post', short: 'Café', badge: 'Nordpol-Café & Postamt' },
  cinema: { id: 'cinema', name: 'Kino', short: 'Kino', badge: 'Nordpol-Kino' },
  airport: { id: 'airport', name: 'Gate DE✈USA', short: 'Gate', badge: 'Abflug-Gate DE ✈ USA' },
}

export const LOCATION_ORDER = ['village', 'postoffice', 'cinema', 'airport']
