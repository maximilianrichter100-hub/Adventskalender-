import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Delete } from 'lucide-react'
import { checkCode, rememberCode } from '../lib/vault'

/**
 * Code-Sperre vor dem ganzen Kalender. Der Code wird auf dem Gerät gemerkt.
 */
export default function CodeGate({ onUnlock }) {
  const [code, setCode] = useState('')
  const [open, setOpen] = useState(false)
  const shake = useAnimationControls()

  useEffect(() => {
    if (code.length < 4) return
    let alive = true
    checkCode(code).then((ok) => {
      if (!alive) return
      if (ok) {
        rememberCode(code)
        setOpen(true)
        navigator.vibrate?.([30, 40, 60])
        setTimeout(onUnlock, 1100)
      } else {
        navigator.vibrate?.([80, 40, 80])
        shake.start({ x: [0, -14, 14, -10, 10, -5, 5, 0], transition: { duration: 0.45 } })
        setTimeout(() => alive && setCode(''), 450)
      }
    })
    return () => {
      alive = false
    }
  }, [code, onUnlock, shake])

  const press = (d) => {
    if (open) return
    navigator.vibrate?.(6)
    setCode((c) => (c.length < 4 ? c + d : c))
  }
  const del = () => setCode((c) => c.slice(0, -1))

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden px-6" style={{ background: 'radial-gradient(120% 80% at 50% 0%, #fbe3ec 0%, #f3cfdc 55%, #e9bccd 100%)' }} animate={open ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }} transition={{ delay: open ? 0.7 : 0, duration: 0.4 }}>
        {/* Schneeflocken-Punkte */}
        <div className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: 'radial-gradient(rgba(67,102,198,0.25) 1.2px, transparent 1.2px)', backgroundSize: '22px 22px' }} />

        {/* Schloss */}
        <motion.svg viewBox="0 0 120 140" className="relative h-[120px] w-[104px]" aria-hidden="true" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
          <motion.path d="M34 64 V42 C34 26 46 16 60 16 C74 16 86 26 86 42 V64" fill="none" stroke="#4366c6" strokeWidth="11" strokeLinecap="round" animate={open ? { y: -16, rotate: 0 } : { y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }} style={{ originX: '86px', originY: '64px' }} />
          <rect x="18" y="60" width="84" height="66" rx="16" fill="#4366c6" />
          <rect x="18" y="60" width="84" height="20" rx="10" fill="#fff" opacity="0.15" />
          <path d="M60 104 C52 98 46 93 46 87 C46 82 50 79 54 79 C57 79 59 81 60 83 C61 81 63 79 66 79 C70 79 74 82 74 87 C74 93 68 98 60 104 Z" fill={open ? '#ff6f91' : '#fbe3ec'} />
        </motion.svg>

        <div className="relative mt-4 font-hand text-[38px] font-bold leading-none text-[#4366c6]">Nur für dich</div>
        <div className="relative mt-1 text-[14px] font-bold text-[#4366c6]/70">Gib deinen Code ein</div>

        {/* Punkte */}
        <motion.div animate={shake} className="relative mt-6 flex gap-4">
          {[0, 1, 2, 3].map((i) => (
            <motion.div key={i} className="h-4 w-4 rounded-full border-[2.5px] border-[#4366c6]" animate={{ backgroundColor: i < code.length ? (open ? '#ff6f91' : '#4366c6') : 'rgba(255,255,255,0.6)', scale: i === code.length - 1 ? [1.3, 1] : 1 }} />
          ))}
        </motion.div>

        {/* Tastenfeld */}
        <div className="relative mt-8 grid grid-cols-3 gap-3.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k, i) =>
            k === '' ? (
              <div key={i} />
            ) : (
              <motion.button
                key={i}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => (k === 'del' ? del() : press(k))}
                className="flex h-[70px] w-[70px] items-center justify-center rounded-full border-[2.4px] border-[#4366c6] bg-white/80 text-[28px] font-extrabold text-[#4366c6] shadow-[2px_3px_0_#4366c6] active:translate-y-[2px] active:shadow-none"
                aria-label={k === 'del' ? 'Löschen' : k}
              >
                {k === 'del' ? <Delete className="h-6 w-6" /> : k}
              </motion.button>
            ),
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
