import doors from '../data/doors.json'

export const DOORS = [...doors].sort((a, b) => a.day - b.day)

export function getDoor(day) {
  return DOORS.find((d) => d.day === Number(day)) || null
}

export const LOCATIONS = {
  home: { id: 'home', name: 'Angelinas Haus', short: 'Haus', badge: 'Angelinas Haus' },
  rockefeller: { id: 'rockefeller', name: 'Rockefeller', short: 'Rockefeller', badge: 'Rockefeller Center' },
  newyork: { id: 'newyork', name: 'New York', short: 'New York', badge: 'Little New York' },
}

export const LOCATION_ORDER = ['home', 'rockefeller', 'newyork']
