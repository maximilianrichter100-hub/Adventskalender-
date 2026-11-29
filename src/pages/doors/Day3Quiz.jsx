import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Gift, RotateCcw, Trophy, X } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { celebrate } from '../../lib/confetti'
import { load, save } from '../../lib/storage'

export default function Day3Quiz({ door }) {
  const questions = door.questions || []
  const key = `quiz.${door.day}`
  const [step, setStep] = useState(0) // 0..n-1 Fragen, n = Ergebnis
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [best] = useState(() => load(key, null))

  const q = questions[step]
  const finished = step >= questions.length

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }

  const next = () => {
    const nextStep = step + 1
    setPicked(null)
    setStep(nextStep)
    if (nextStep >= questions.length) {
      const final = score
      const prev = load(key, null)
      save(key, { score: final, total: questions.length, best: Math.max(final, prev?.best ?? 0), at: Date.now() })
      setTimeout(celebrate, 250)
    }
  }

  const restart = () => {
    setStep(0)
    setPicked(null)
    setScore(0)
  }

  return (
    <DoorLayout door={door}>
      <div className="mb-4">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
          <span>{finished ? 'Auswertung' : `Frage ${step + 1} von ${questions.length}`}</span>
          <span className="text-gold-300">{score} Punkte</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300" animate={{ width: `${(Math.min(step + (picked !== null ? 1 : 0), questions.length) / questions.length) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        </div>
      </div>

      <div className="relative min-h-[460px]">
        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 60, rotate: 2 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              exit={{ opacity: 0, x: -60, rotate: -2 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className="glass-strong rounded-[28px] p-5"
            >
              {step === 0 && <div className="mb-1 text-[12px] font-medium text-gold-300">{door.title}</div>}
              <h2 className="font-display text-[24px] font-bold leading-snug">{q.question}</h2>
              <div className="mt-5 grid gap-2.5">
                {q.options.map((opt, i) => {
                  const isRight = i === q.answer
                  const state = picked === null ? 'idle' : isRight ? 'right' : picked === i ? 'wrong' : 'dim'
                  return (
                    <motion.button
                      key={i}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => choose(i)}
                      animate={state === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : {}}
                      className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] font-medium transition ${
                        state === 'idle'
                          ? 'border-white/15 bg-white/5 hover:bg-white/10'
                          : state === 'right'
                            ? 'border-emerald-300/60 bg-emerald-400/20'
                            : state === 'wrong'
                              ? 'border-rose-300/60 bg-rose-500/20'
                              : 'border-white/5 bg-white/[0.03] opacity-50'
                      }`}
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-[12px] font-bold">
                        {state === 'right' ? <Check className="h-4 w-4" /> : state === 'wrong' ? <X className="h-4 w-4" /> : String.fromCharCode(65 + i)}
                      </span>
                      {opt}
                    </motion.button>
                  )
                })}
              </div>
              <AnimatePresence>
                {picked !== null && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                    <p className="rounded-2xl bg-white/5 px-4 py-3 text-[14px] leading-relaxed text-white/85">
                      {picked === q.answer ? q.right || 'Richtig!' : q.wrong || 'Leider falsch.'}
                    </p>
                    <button type="button" onClick={next} className="btn-gold mt-4 w-full">
                      {step + 1 < questions.length ? 'Nächste Frage' : 'Zur Auswertung'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              className="text-center"
            >
              <div className="glass-strong rounded-[28px] p-6">
                <Trophy className="mx-auto h-12 w-12 text-gold-300" />
                <div className="mt-3 font-display text-5xl font-bold text-gradient-gold">
                  {score} / {questions.length}
                </div>
                <p className="mt-2 text-[15px] text-white/80">{verdict(score, questions.length)}</p>
                {best?.best != null && <p className="mt-1 text-[11px] text-white/45">Bisheriger Bestwert: {Math.max(best.best, score)} / {questions.length}</p>}
              </div>

              {door.reward && (
                <motion.div
                  initial={{ opacity: 0, rotateX: 40, y: 20 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0 }}
                  transition={{ delay: 0.45, type: 'spring', stiffness: 160, damping: 18 }}
                  className="relative mt-5 overflow-hidden rounded-[26px] border border-gold-400/50 bg-gradient-to-br from-[#3a2410] via-[#5a3812] to-[#2a1808] p-5 text-left shadow-[0_20px_60px_-20px_rgba(245,185,66,0.6)]"
                >
                  <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gold-400/20 blur-2xl" />
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300">
                    <Gift className="h-4 w-4" /> Belohnung freigeschaltet
                  </div>
                  <div className="mt-2 font-display text-xl font-bold">{door.reward.title}</div>
                  <p className="mt-1 text-[14px] leading-relaxed text-white/80">{door.reward.text}</p>
                </motion.div>
              )}

              <button type="button" onClick={restart} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold hover:bg-white/15">
                <RotateCcw className="h-4 w-4" /> Nochmal spielen
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DoorLayout>
  )
}

function verdict(s, n) {
  if (s === n) return 'Perfekt! Du kennst uns besser als jeder andere. 🥇'
  if (s >= n - 1) return 'Fast perfekt – ich bin beeindruckt!'
  if (s >= n / 2) return 'Solide! Den Rest frischen wir bald gemeinsam auf.'
  return 'Ups! Wir müssen dringend mehr Zeit zusammen verbringen. 😄'
}
