import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider } from './context/AppContext'
import { MusicProvider } from './context/MusicContext'
import WorldLayer from './components/world/WorldLayer'
import DoorPage from './pages/DoorPage'
import Toast from './components/ui/Toast'
import DevBanner from './components/ui/DevBanner'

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
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={null} />
            <Route path="/tag/:day" element={<DoorPage />} />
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
  // Direkt auf eine Türchen-Seite verlinkt? Dann ohne Startscreen zurück zur Welt.
  const hash = window.location.hash || ''
  const startsOnDoor = /^#\/tag\//.test(hash)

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
