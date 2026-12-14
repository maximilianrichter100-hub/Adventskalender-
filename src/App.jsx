import { useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider } from './context/AppContext'
import { MusicProvider } from './context/MusicContext'
import WorldLayer from './components/world/WorldLayer'
import DoorPage from './pages/DoorPage'
import { MaxiBooth } from './pages/doors/LongDistancePhotoboothDoor'
import { MaxiRanking } from './pages/doors/RankingDuelDoor'
import Toast from './components/ui/Toast'
import DevBanner from './components/ui/DevBanner'
import CodeGate from './components/CodeGate'
import { isUnlocked } from './lib/vault'

function Shell() {
  const location = useLocation()
  const isWorld = location.pathname === '/'

  return (
    <>
      {/* Die Winterwelt bleibt dauerhaft gemountet → Zustand bleibt erhalten */}
      <WorldLayer active={isWorld} />
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Routes location={location}>
            <Route path="/" element={null} />
            <Route path="/tag/:day" element={<DoorPage />} />
            <Route path="/maxi-booth" element={<MaxiBooth />} />
            <Route path="/maxi-ranking" element={<MaxiRanking />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      <Toast />
      <DevBanner />
    </>
  )
}

export default function App() {
  // Code-Sperre: erst nach richtigem Code (einmal pro Gerät) wird der Kalender geladen
  const [unlocked, setUnlocked] = useState(null)
  useEffect(() => {
    isUnlocked().then(setUnlocked)
  }, [])
  if (unlocked === null) return null
  if (!unlocked) return <CodeGate onUnlock={() => setUnlocked(true)} />
  return <Calendar />
}

function Calendar() {
  // Direkt auf eine Türchen-Seite verlinkt? Dann ohne Startscreen zurück zur Welt.
  const hash = window.location.hash || ''
  const startsOnDoor = /^#\/(tag\/|maxi-booth|maxi-ranking)/.test(hash)

  return (
    <HashRouter>
      <MusicProvider>
        <AppProvider initialIntroDone={startsOnDoor}>
          <Shell />
        </AppProvider>
      </MusicProvider>
    </HashRouter>
  )
}
