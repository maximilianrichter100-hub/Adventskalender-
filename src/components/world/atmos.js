import * as THREE from 'three'

// Ziel-Werte der 3 Atmosphären
export const THEME_PRESETS = {
  winter: {
    skyTop: '#050b22',
    skyBottom: '#1f3566',
    fog: '#14234a',
    hemiSky: '#9fb8ff',
    hemiGround: '#1b2547',
    hemi: 0.6,
    moon: '#d6e4ff',
    moonI: 1.25,
    ambient: 0.22,
    glow: 1.0,
    snow: 1,
    gold: 0,
    aurora: 0,
    stars: 1,
    ice: '#2a4a7a',
  },
  aurora: {
    skyTop: '#020814',
    skyBottom: '#0b2a3a',
    fog: '#0a2030',
    hemiSky: '#7fe6d0',
    hemiGround: '#122838',
    hemi: 0.55,
    moon: '#b9fff0',
    moonI: 0.95,
    ambient: 0.2,
    glow: 1.1,
    snow: 1,
    gold: 0.15,
    aurora: 1,
    stars: 1,
    ice: '#1f6a78',
  },
  gold: {
    skyTop: '#1d0f2e',
    skyBottom: '#c4683e',
    fog: '#4a2a3a',
    hemiSky: '#ffd29a',
    hemiGround: '#3a2433',
    hemi: 0.85,
    moon: '#ffd9a0',
    moonI: 1.35,
    ambient: 0.3,
    glow: 1.6,
    snow: 0.25,
    gold: 1,
    aurora: 0,
    stars: 0.45,
    ice: '#6a4a5a',
  },
}

const COLOR_KEYS = ['skyTop', 'skyBottom', 'fog', 'hemiSky', 'hemiGround', 'moon', 'ice']
const NUM_KEYS = ['hemi', 'moonI', 'ambient', 'glow', 'snow', 'gold', 'aurora', 'stars']

function make(preset) {
  const o = {}
  COLOR_KEYS.forEach((k) => (o[k] = new THREE.Color(preset[k])))
  NUM_KEYS.forEach((k) => (o[k] = preset[k]))
  return o
}

/** Aktueller, weich überblendeter Zustand – wird jedes Frame vom ThemeController aktualisiert. */
export const atmos = make(THEME_PRESETS.winter)
const targetCache = Object.fromEntries(Object.entries(THEME_PRESETS).map(([k, v]) => [k, make(v)]))

export function setAtmosInstant(themeId) {
  const t = targetCache[themeId] || targetCache.winter
  COLOR_KEYS.forEach((k) => atmos[k].copy(t[k]))
  NUM_KEYS.forEach((k) => (atmos[k] = t[k]))
}

export function stepAtmos(themeId, delta) {
  const t = targetCache[themeId] || targetCache.winter
  const k = 1 - Math.exp(-delta * 2.2)
  COLOR_KEYS.forEach((key) => atmos[key].lerp(t[key], k))
  NUM_KEYS.forEach((key) => (atmos[key] += (t[key] - atmos[key]) * k))
}
