import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider } from './context/AppContext'
import { MusicProvider } from './context/MusicContext'
import WorldLayer from './components/world/WorldLayer'
import DoorPage from './pages/DoorPage'
import { MaxiBooth } from './pages/doors/LongDistancePhotoboothDoor'
import { MaxiRanking } from './pages/doors/RankingDuelDoor'
import { MaxiWhoOfUs } from './pages/MaxiWhoOfUs'
import Toast from './components/ui/Toast'
import DevBanner from './components/ui/DevBanner'
import { useEffect, useState } from 'react'
import { FinaleHome, FinaleHomeButton } from './pages/doors/FinaleDoor'
import { isFinaleDone } from './lib/finale'

function Shell() {
  const location = useLocation()
  const isWorld = location.pathname === '/'
  const [finale, setFinale] = useState(isFinaleDone)
  const [homeOpen, setHomeOpen] = useState(() => { try { return sessionStorage.getItem('fh-closed') !== '1' } catch { return true } })
  const closeHome = () => { try { sessionStorage.setItem('fh-closed', '1') } catch { /* egal */ } setHomeOpen(false) }
  useEffect(() => {
    const f = (e) => { setFinale(isFinaleDone()); if (e?.type === 'finale-done') setHomeOpen(true) }
    window.addEventListener('finale-done', f)
    const id = setInterval(f, 60000)
    return () => {
      window.removeEventListener('finale-done', f)
      clearInterval(id)
    }
  }, [])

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
            <Route path="/maxi-wer" element={<MaxiWhoOfUs />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      {finale && isWorld && homeOpen && <FinaleHome onClose={closeHome} />}
      {finale && isWorld && !homeOpen && <FinaleHomeButton onOpen={() => setHomeOpen(true)} />}
      <Toast />
      <DevBanner />
    </>
  )
}

export default function App() {
  // Direkt auf eine Türchen-Seite verlinkt? Dann ohne Startscreen zurück zur Welt.
  const hash = window.location.hash || ''
  const startsOnDoor = /^#\/(tag\/|maxi-booth|maxi-ranking|maxi-wer)/.test(hash)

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
