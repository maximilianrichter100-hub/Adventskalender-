import { AnimatePresence, motion } from 'framer-motion'
import { useApp } from '../../context/AppContext'

export default function Toast() {
  const { toast } = useApp()
  return (
    <div className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+var(--banner-h)+112px)] z-[60] flex justify-center pointer-events-none px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="glass-strong rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-2xl max-w-sm text-center"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
