import { useState } from 'react'
import { Check } from 'lucide-react'

/** Nur für Maxi: seine 20 Antworten für Tür 17 abgeben (#/maxi-wer). Schickt sie per ntfy, Claude trägt sie ins Spiel ein. */
const NTFY = 'https://ntfy.sh/maxis-koffer-angelina-2512'
const KEY = 'maxi-wer-v1'
const SF = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif'
const Q = [
  'Wer hat zuerst „Ich liebe dich“ gesagt?',
  'Wer hat beim Kochen die größeren Katastrophen angerichtet?',
  'Wer hat beim ersten Date mehr geredet?',
  'Wer von uns beiden ist sturer?',
  'Wer ist pünktlicher?',
  'Wer stellt sich morgens fünf Wecker und drückt trotzdem ständig auf Snooze?',
  'Wer isst dem anderen heimlich das letzte Stück oder die letzten Pommes vom Teller?',
  'Wer verlegt ständig sein Handy oder seinen Schlüssel?',
  'Wer kocht bei uns besser?',
  'Wer räumt eher auf?',
  'Wer hat im Auto die Musik-Kontrolle?',
  'Wer ist der bessere Autofahrer?',
  'Wer verfährt sich öfter – selbst mit Navi?',
  'Wer schläft beim Film schauen zuerst ein?',
  'Wer klaut nachts die Bettdecke?',
  'Wer plant unsere Urlaube und Ausflüge?',
  'Wer gibt schneller Geld aus?',
  'Wer hat nach einer Diskussion zuerst wieder gute Laune?',
  'Wer gewinnt öfter beim Spieleabend?',
  'Wer hat bei uns meistens recht?',
]

export function MaxiWhoOfUs() {
  const [ans, setAns] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]')
    } catch {
      return []
    }
  })
  const [state, setState] = useState('') // '' | sending | sent | error
  const pick = (i, v) => {
    const n = [...ans]
    n[i] = v
    setAns(n)
    setState('')
    try {
      localStorage.setItem(KEY, JSON.stringify(n))
    } catch {
      /* egal */
    }
  }
  const done = Q.every((_, i) => ans[i])
  const code = Q.map((_, i) => ans[i] || '?').join('')
  const send = async () => {
    setState('sending')
    try {
      const body = `MAXI-WER-CODE: ${code}\n\n${Q.map((q, i) => `${i + 1}. ${q} → ${ans[i] === 'A' ? 'Angelina' : 'Maxi'}`).join('\n')}`
      await fetch(`${NTFY}?title=${encodeURIComponent('Tür 17: Maxis Antworten')}`, { method: 'POST', body })
      setState('sent')
    } catch {
      setState('error')
    }
  }
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-[#f2f2f7] text-black" style={{ fontFamily: SF, WebkitOverflowScrolling: "touch" }}>
      <div className="mx-auto max-w-md px-4 pb-16 pt-[max(24px,env(safe-area-inset-top))]">
        <div className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#8e8e93]">Nur für Maxi · Tür 17</div>
        <h1 className="mt-1 text-[32px] font-bold leading-tight tracking-[-0.02em]">Deine Schilder</h1>
        <p className="mt-1 text-[15px] text-[#8e8e93]">Wer ist es? Tipp bei jeder Frage auf eine Seite. {Q.filter((_, i) => ans[i]).length}/20</p>
        <div className="mt-5 space-y-3">
          {Q.map((q, i) => (
            <div key={i} className="rounded-[14px] bg-white p-4">
              <div className="text-[13px] font-semibold text-[#8e8e93]">{i + 1}</div>
              <div className="mt-0.5 text-[17px] font-semibold leading-snug">{q}</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  ['A', 'Angelina'],
                  ['M', 'Maxi'],
                ].map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => pick(i, v)}
                    className="h-11 rounded-full text-[16px] font-semibold transition-colors"
                    style={ans[i] === v ? { background: '#000', color: '#fff' } : { background: '#f2f2f7', color: '#000' }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={!done || state === 'sending'}
          onClick={send}
          className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold text-white disabled:opacity-35"
          style={{ background: state === 'sent' ? '#34c759' : '#000' }}
        >
          {state === 'sent' ? (
            <>
              <Check className="h-5 w-5" strokeWidth={2.8} /> Gesendet
            </>
          ) : state === 'sending' ? (
            'Senden …'
          ) : done ? (
            'Antworten abschicken'
          ) : (
            `Noch ${20 - Q.filter((_, i) => ans[i]).length} offen`
          )}
        </button>
        <p className="mt-3 text-center text-[13px] text-[#8e8e93]">
          {state === 'error' ? 'Hat nicht geklappt – schick Claude diesen Code:' : state === 'sent' ? 'Sag Claude kurz Bescheid. Dein Code:' : done ? 'Dein Code:' : ''}
          {done && <span className="ml-1 font-mono font-semibold text-black">{code}</span>}
        </p>
      </div>
    </div>
  )
}
