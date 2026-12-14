import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMusic } from '../../context/MusicContext'
import { isTestMode } from '../../lib/time'
import { decryptUrl } from '../../lib/vault'

/**
 * Türchen: Tannenzauber – eigenständiges Spiel, verschlüsselt abgelegt (public/tannenzauber/game.enc),
 * wird mit dem Kalender-Code entschlüsselt und bildschirmfüllend im iframe gezeigt.
 * Schließen entfernt das iframe (Ton stoppt) und führt zurück zum Kalender.
 */
const SRC = './tannenzauber/game.enc'

export default function TannenzauberDoor({ door }) {
  const navigate = useNavigate()
  const music = useMusic()

  // Die Kalendermusik läuft im Spiel weiter
  useEffect(() => {
    music.play()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [url, setUrl] = useState(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    let u = null
    let alive = true
    decryptUrl(SRC)
      .then((buf) => {
        // eigene Spielmusik ausblenden, damit nur die Kalendermusik läuft
        const html = new TextDecoder()
          .decode(buf)
          .replace('</head>', '<style>[aria-label="Musik und Kamin"]{display:none!important}</style></head>')
          // Start mit ungeschmücktem Baum (keine Kugeln, Lichter, Girlande, Spitze)
          .replaceAll('{...Fd,items:Tu()}', '{...Fd,items:[],bulbs:0,garland:0,top:0}')
          .replace('bu="tannenzauber.v1"', 'bu="tannenzauber.v2"')
          // kein HTML-Export
          .replace('ct(bt,"HTML exportieren",tu,Uy,"","HTML exportieren"),', '')
          // beim Feiern nicht die eigene Spielmusik starten
          .replace('Di=0,Zn||Eu(),', 'Di=0,')
        const x = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
        u = x
        if (alive) setUrl(x)
        else URL.revokeObjectURL(x)
      })
      .catch(() => alive && setErr(true))
    return () => {
      alive = false
      if (u) URL.revokeObjectURL(u)
    }
  }, [])

  const barTop = isTestMode ? 44 : 0

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col bg-[#0d1a14]"
      style={{ paddingTop: barTop }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 bg-[#0d1a14] px-3 text-white" style={{ paddingTop: 'max(6px, env(safe-area-inset-top))', paddingBottom: 6 }}>
        <div className="min-w-0 truncate text-[14px] font-bold">{door.title}</div>
        <button type="button" onClick={() => navigate('/')} className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-bold" aria-label="Schließen">
          <X className="h-4 w-4" /> Schließen
        </button>
      </div>
      {!url && (
        <div className="flex flex-1 items-center justify-center text-[15px] font-bold text-white/70">{err ? 'Der Baum konnte nicht geladen werden.' : 'Der Baum wird geschmückt …'}</div>
      )}
      {url && (
      <iframe
        src={url}
        title="Unser erster eigener Weihnachtsbaum"
        allow="fullscreen"
        allowFullScreen
        className="block w-full flex-1 border-0"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      />
      )}
    </motion.div>
  )
}
