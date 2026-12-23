import { isTestMode, getDecemberDay } from './time'

const KEY = 'nordpol.finale.done'
const store = () => (isTestMode ? sessionStorage : localStorage)

export function isFinaleDone() {
  try {
    if (store().getItem(KEY) === '1') return true
  } catch {
    /* ignore */
  }
  return getDecemberDay() >= 25
}

export function setFinaleDone() {
  try {
    store().setItem(KEY, '1')
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event('finale-done'))
}

export function resetFinale() {
  try {
    store().removeItem(KEY)
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event('finale-done'))
}
