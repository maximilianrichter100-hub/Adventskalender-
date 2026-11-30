import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { load, save } from '../lib/storage'

const AppContext = createContext(null)

export const THEMES = [
  { id: 'rosa', name: 'Rosa Schnee' },
  { id: 'nacht', name: 'Winternacht' },
  { id: 'gold', name: 'Goldzauber' },
]

export function AppProvider({ children, initialIntroDone = false }) {
  const [opened, setOpened] = useState(() => load('opened', []))
  const [theme, setThemeState] = useState(() => {
    const t = load('theme', 'rosa')
    return THEMES.some((x) => x.id === t) ? t : 'rosa'
  })
  const [introDone, setIntroDone] = useState(initialIntroDone)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => save('opened', opened), [opened])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const markOpened = useCallback((day) => {
    setOpened((prev) => (prev.includes(day) ? prev : [...prev, day].sort((a, b) => a - b)))
  }, [])

  const setTheme = useCallback((t) => {
    setThemeState(t)
    save('theme', t)
  }, [])

  const cycleTheme = useCallback(() => {
    setThemeState((cur) => {
      const i = THEMES.findIndex((x) => x.id === cur)
      const nextId = THEMES[(i + 1) % THEMES.length].id
      save('theme', nextId)
      return nextId
    })
  }, [])

  const showToast = useCallback((text, icon = null) => {
    clearTimeout(toastTimer.current)
    setToast({ text, icon, id: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }, [])

  const value = useMemo(
    () => ({
      opened,
      markOpened,
      theme,
      setTheme,
      cycleTheme,
      introDone,
      setIntroDone,
      toast,
      showToast,
    }),
    [opened, markOpened, theme, setTheme, cycleTheme, introDone, toast, showToast],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
