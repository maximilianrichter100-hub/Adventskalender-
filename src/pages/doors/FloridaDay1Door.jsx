import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Check, ChevronLeft, ChevronRight, Plane, X } from 'lucide-react'
import DoorLayout from '../DoorLayout'
import { useMusic } from '../../context/MusicContext'
import { playSound, unlockSounds } from './sounds'

const LOOP = './media/music/florida-loop.mp3'
const CHECKS = ['Sonnenbrille & Sommer-Outfits am Start', 'Kamera-Speicher für 1.000 Fotos frei', 'Maximale Vorfreude aktiviert']

/* ---------- kleine Comic-Bausteine ---------- */
const CSS = `
.fl-panel{position:relative;overflow:hidden;border:4px solid #14213d;border-radius:22px;box-shadow:6px 7px 0 #14213d}
.fl-dots{position:absolute;inset:0;pointer-events:none;opacity:.18;background-image:radial-gradient(#14213d 1.2px,transparent 1.3px);background-size:9px 9px}
.fl-bubble{position:absolute;background:#fff;border:3px solid #14213d;border-radius:18px;padding:4px 12px;font:900 18px/1.1 'Inter';color:#14213d;box-shadow:3px 3px 0 #14213d;white-space:nowrap}
.fl-bubble:after{content:'';position:absolute;bottom:-12px;left:22px;border:8px solid transparent;border-top:10px solid #14213d}
.fl-pow{position:absolute;font:900 30px/1 'Inter';color:#ffcc5c;-webkit-text-stroke:2px #14213d;text-shadow:3px 3px 0 #14213d;letter-spacing:.02em}
.fl-e{position:absolute;line-height:1;filter:drop-shadow(2px 3px 0 rgba(20,33,61,.35))}
`
const E = ({ c, style, size = 40, ...m }) => (
  <motion.span className="fl-e" style={{ fontSize: size, ...style }} {...m}>
    {c}
  </motion.span>
)
const Sun = ({ top = '10%', right = '12%', size = 64 }) => (
  <motion.div className="absolute rounded-full bg-[#ffd95c] shadow-[0_0_40px_12px_rgba(255,217,92,.6)]" style={{ top, right, width: size, height: size }} animate={{ scale: [1, 1.07, 1] }} transition={{ duration: 2.5, repeat: Infinity }} />
)
const Waves = ({ bottom = 0, color = '#1fb5b0', h = 70 }) => (
  <svg className="absolute inset-x-0" style={{ bottom, height: h }} viewBox="0 0 400 70" preserveAspectRatio="none">
    <motion.path fill={color} animate={{ d: ['M0 30 Q50 15 100 30 T200 30 T300 30 T400 30 V70 H0Z', 'M0 30 Q50 45 100 30 T200 30 T300 30 T400 30 V70 H0Z', 'M0 30 Q50 15 100 30 T200 30 T300 30 T400 30 V70 H0Z'] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} />
    <motion.path fill="rgba(255,255,255,.35)" animate={{ d: ['M0 40 Q60 30 120 40 T240 40 T360 40 T480 40 V70 H0Z', 'M0 40 Q60 50 120 40 T240 40 T360 40 T480 40 V70 H0Z', 'M0 40 Q60 30 120 40 T240 40 T360 40 T480 40 V70 H0Z'] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
  </svg>
)
const Palm = ({ left, bottom = 40, size = 64, delay = 0 }) => <E c="🌴" size={size} style={{ left, bottom, transformOrigin: '50% 100%' }} animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 3, repeat: Infinity, delay }} />

function Gator({ w = 150, flip = false, delay = 0 }) {
  return (
    <svg width={w} height={w * 0.42} viewBox="0 0 150 63" style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
      <path d="M0 40 Q30 28 70 30 L120 30 Q140 31 148 38 L120 44 L70 46 Q30 50 0 40Z" fill="#3e6b3a" stroke="#14213d" strokeWidth="3" />
      {[20, 34, 48, 62].map((x) => (
        <path key={x} d={`M${x} 32 l5 -7 l5 7`} fill="#2f5530" stroke="#14213d" strokeWidth="2" />
      ))}
      <motion.g style={{ originX: '78px', originY: '42px' }} animate={{ rotate: [0, 16, 0, 0] }} transition={{ duration: 1.6, repeat: Infinity, delay, times: [0, 0.15, 0.3, 1] }}>
        <path d="M76 42 L146 40 Q140 50 120 50 L76 48Z" fill="#4f8048" stroke="#14213d" strokeWidth="3" />
        {[90, 102, 114, 126].map((x) => (
          <path key={x} d={`M${x} 42 l3 -5 l3 5`} fill="#fff" />
        ))}
      </motion.g>
      <circle cx="96" cy="28" r="7" fill="#ffd95c" stroke="#14213d" strokeWidth="3" />
      <circle cx="98" cy="28" r="2.5" fill="#14213d" />
    </svg>
  )
}

const ANIMALS = [
  { c: '🦩', n: 'Rosa Löffler' },
  { c: '🐢', n: 'Schildkröte' },
  { c: '🦅', n: 'Fischadler' },
  { c: '🐬', n: 'Delfin' },
  { c: '🦝', n: 'Waschbär' },
  { c: '🐍', n: 'Schlange' },
]
function Discover() {
  const [open, setOpen] = useState([])
  return (
    <>
      <Sun top="5%" right="8%" size={40} />
      <Waves bottom="0%" h={120} color="#2f8f8a" />
      <div className="absolute left-3 top-3 rounded-full border-[3px] border-[#14213d] bg-white px-3 py-1 text-[13px] font-black shadow-[2px_2px_0_#14213d]">
        {open.length}/6 entdeckt
      </div>
      <div className="absolute inset-x-3 bottom-4 top-14 grid grid-cols-3 gap-2">
        {ANIMALS.map((a, k) => {
          const shown = open.includes(k)
          return (
            <motion.button key={a.n} type="button" whileTap={{ scale: 0.9 }} onClick={() => {
              if (shown) return
              playSound('clicks', 0.6)
              setOpen((o) => [...o, k])
            }} className="relative grid place-items-center" aria-label="Busch antippen">
              <AnimatePresence mode="wait">
                {shown ? (
                  <motion.div key="a" initial={{ scale: 0, y: 30, rotate: -30 }} animate={{ scale: 1, y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }} className="flex flex-col items-center">
                    <motion.span className="text-[48px]" animate={{ y: [0, -6, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
                      {a.c}
                    </motion.span>
                    <span className="mt-0.5 rounded-md border-2 border-[#14213d] bg-white px-1.5 text-[11px] font-black">{a.n}</span>
                  </motion.div>
                ) : (
                  <motion.span key="b" className="text-[58px]" exit={{ scale: 1.6, opacity: 0, rotate: 30, transition: { duration: 0.2 } }} animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 1.6 + k * 0.2, repeat: Infinity }}>
                    🌿
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )
        })}
      </div>
      {open.length === 6 && (
        <motion.div className="fl-pow" style={{ right: '6%', top: '3%', fontSize: 24 }} initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }}>
          ALLE GEFUNDEN!
        </motion.div>
      )}
    </>
  )
}

/* ---------- Foto-Szenen (eure Bilder) ---------- */
function PhotoScene({ img, video, pow, bubble, powPos = { right: '6%', top: '8%' }, spray }) {
  return (
    <>
      {video ? (
        <video src={video} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <motion.img src={img} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.15, x: -8 }} animate={{ scale: 1.02, x: 8 }} transition={{ duration: 7, ease: 'easeOut' }} />
      )}
      <motion.div className="pointer-events-none absolute inset-0 bg-white" initial={{ opacity: 0.8 }} animate={{ opacity: 0 }} transition={{ duration: 0.5 }} />
      {spray &&
        [...Array(8)].map((_, k) => (
          <motion.span key={k} className="absolute h-2.5 w-2.5 rounded-full bg-white/90" style={{ left: `${10 + k * 4}%`, bottom: '30%' }} animate={{ x: [0, -30 - k * 6], y: [0, -30 - (k % 3) * 14, 10], opacity: [0, 1, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: k * 0.11 }} />
        ))}
      {pow && (
        <motion.div className="fl-pow" style={powPos} initial={{ scale: 0, rotate: -15 }} animate={{ scale: [0, 1.3, 1], rotate: [-15, 5, -3] }} transition={{ delay: 0.6, duration: 0.5 }}>
          {pow}
        </motion.div>
      )}
      {bubble && (
        <motion.div className="fl-bubble" style={{ left: '6%', top: '6%' }} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9, type: 'spring', stiffness: 300, damping: 14 }}>
          {bubble}
        </motion.div>
      )}
    </>
  )
}

function GatorPhoto() {
  const [snap, setSnap] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => {
      setSnap(true)
      playSound('boom')
      navigator.vibrate?.([80, 40, 120])
    }, 2600)
    return () => clearTimeout(t)
  }, [])
  return (
    <motion.div className="absolute inset-0" animate={snap ? { x: [0, -12, 12, -8, 8, 0], y: [0, 6, -6, 4, 0] } : {}} transition={{ duration: 0.5 }}>
      <motion.img src="./media/florida/gator-calm.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.12 }} animate={{ scale: 1.02 }} transition={{ duration: 3 }} />
      <AnimatePresence>
        {snap && <motion.img key="snap" src="./media/florida/gator-snap.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.15 }} />}
      </AnimatePresence>
      {!snap && (
        <motion.div className="fl-bubble" style={{ left: '6%', top: '6%' }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 }}>
          Ohh, wie süß … 🥰
        </motion.div>
      )}
      {snap && (
        <motion.div className="fl-pow" style={{ left: '8%', top: '8%', fontSize: 40 }} initial={{ scale: 0, rotate: -20 }} animate={{ scale: [0, 1.5, 1.1], rotate: [-20, 8, -4] }} transition={{ duration: 0.4 }}>
          SCHNAPP!!
        </motion.div>
      )}
    </motion.div>
  )
}

/* ---------- Szenen ---------- */
const SCENES = {
  photo: (p) => <PhotoScene {...p} />,
  gatorPhoto: () => <GatorPhoto />,
  landing: () => (
    <>
      <Sun />
      <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[#6b7280]" />
      <div className="absolute inset-x-0 bottom-[13%] h-1.5 bg-[repeating-linear-gradient(90deg,#fff_0_22px,transparent_22px_44px)]" />
      <Palm left="4%" bottom="28%" />
      <Palm left="78%" bottom="28%" size={74} delay={0.6} />
      <E c="✈️" size={64} style={{ left: 0, top: 0 }} initial={{ x: -80, y: 20, rotate: 20 }} animate={{ x: [-80, 120, 150], y: [20, 170, 175], rotate: [20, 5, 0] }} transition={{ duration: 2.6, ease: 'easeOut' }} />
      <motion.div className="fl-pow" style={{ right: '8%', top: '40%' }} initial={{ scale: 0, rotate: -10 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 2.4 }}>
        TOUCHDOWN!
      </motion.div>
    </>
  ),
  coast: () => (
    <>
      <Sun top="8%" right="70%" size={54} />
      <Waves bottom="38%" h={60} />
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[#f3d9a4]" />
      <div className="absolute inset-x-0 bottom-[12%] h-[14%] bg-[#3f4652]" />
      <motion.div className="absolute bottom-[18%] h-1 w-[200%] bg-[repeating-linear-gradient(90deg,#ffd95c_0_26px,transparent_26px_52px)]" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} />
      <motion.div className="absolute bottom-[26%] flex w-[200%] justify-around" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}>
        {[...Array(8)].map((_, i) => (
          <span key={i} style={{ fontSize: 50 + (i % 3) * 10 }}>
            🌴
          </span>
        ))}
      </motion.div>
      <motion.div className="absolute" style={{ left: '38%', bottom: '12%' }} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.35, repeat: Infinity }}>
        <span className="fl-e" style={{ position: 'static', display: 'inline-block', fontSize: 64, transform: 'scaleX(-1)' }}>🚗</span>
      </motion.div>
      <div className="fl-bubble" style={{ left: '8%', top: '30%' }}>
        Roadtrip! 🎶
      </div>
    </>
  ),
  beach: () => (
    <>
      <Sun />
      <Waves bottom="34%" h={80} />
      <div className="absolute inset-x-0 bottom-0 h-[36%] bg-[#f3d9a4]" />
      <E c="⛱️" size={84} style={{ left: '12%', bottom: '20%' }} animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 3, repeat: Infinity }} />
      <div className="absolute bottom-[12%] left-[44%] h-6 w-24 rounded-md bg-[repeating-linear-gradient(90deg,#ff8a6b_0_12px,#fff_12px_24px)]" />
      <E c="😎" size={34} style={{ left: '48%', bottom: '15%' }} animate={{ rotate: [-10, 10, -10] }} transition={{ duration: 1.6, repeat: Infinity }} />
      <E c="🦀" size={36} style={{ bottom: '6%', left: 0 }} animate={{ x: [20, 260, 20] }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} />
      <E c="🐚" size={26} style={{ right: '10%', bottom: '8%' }} />
    </>
  ),
  hotel: () => (
    <>
      <Sun top="6%" right="8%" size={46} />
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#9fd3a8]" />
      <E c="🏨" size={130} style={{ left: '50%', bottom: '14%', marginLeft: -65 }} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90 }} />
      <Palm left="6%" bottom="16%" />
      <Palm left="78%" bottom="16%" delay={0.5} />
      <E c="🔑" size={42} style={{ right: '22%', top: '22%', transformOrigin: '50% 0%' }} animate={{ rotate: [-25, 25, -25] }} transition={{ duration: 1.4, repeat: Infinity }} />
      <div className="fl-bubble" style={{ left: '10%', top: '16%' }}>
        Check-in! ✨
      </div>
    </>
  ),
  sunset: () => (
    <>
      <motion.div className="absolute left-1/2 h-24 w-24 -translate-x-1/2 rounded-full bg-[#ffcc5c] shadow-[0_0_60px_20px_rgba(255,160,90,.7)]" initial={{ top: '12%' }} animate={{ top: '42%' }} transition={{ duration: 6, ease: 'easeInOut' }} />
      <Waves bottom="0%" h={150} color="#2a4d8f" />
      <div className="absolute bottom-[30%] left-[8%] right-[30%] h-2 bg-[#14213d]" />
      {[10, 22, 34, 46, 58].map((l) => (
        <div key={l} className="absolute bottom-[14%] h-[17%] w-1.5 bg-[#14213d]" style={{ left: `${l}%` }} />
      ))}
      <E c="🥂" size={52} style={{ right: '10%', bottom: '30%' }} animate={{ rotate: [0, -12, 12, 0], scale: [1, 1.15, 1] }} transition={{ duration: 1.8, repeat: Infinity }} />
      <motion.div className="fl-pow" style={{ right: '6%', top: '14%', fontSize: 24 }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
        KLING!
      </motion.div>
    </>
  ),
  breakfast: () => (
    <>
      <Sun top="10%" right="72%" size={50} />
      <div className="absolute inset-x-0 bottom-0 h-[40%] bg-[#c98b5a]" />
      <div className="absolute inset-x-[8%] bottom-[30%] h-3 rounded-full bg-[#8a5a34]" />
      <E c="🥞" size={78} style={{ left: '14%', bottom: '32%' }} animate={{ y: [0, -10, 0] }} transition={{ duration: 1.2, repeat: Infinity }} />
      <E c="🍳" size={54} style={{ left: '44%', bottom: '32%' }} animate={{ rotate: [-6, 6, -6] }} transition={{ duration: 1.5, repeat: Infinity }} />
      <E c="☕" size={58} style={{ right: '10%', bottom: '32%' }} />
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="absolute h-8 w-1.5 rounded-full bg-white/80" style={{ right: `${16 + i * 4}%`, bottom: '48%' }} animate={{ y: [0, -40], opacity: [0, 1, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.5 }} />
      ))}
      <div className="fl-bubble" style={{ left: '12%', top: '14%' }}>
        Guten Morgen! 🥰
      </div>
    </>
  ),
  glades: () => (
    <>
      <Sun top="8%" right="10%" size={50} />
      <div className="absolute inset-x-0 bottom-0 h-[45%] bg-[#b9c46a]" />
      <div className="absolute inset-x-0 bottom-[12%] h-[14%] bg-[#3f4652]" />
      <motion.div className="absolute bottom-[26%] flex w-[200%] justify-around" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}>
        {[...Array(10)].map((_, i) => (
          <span key={i} style={{ fontSize: 34 + (i % 3) * 8 }}>
            {i % 3 ? '🌾' : '🌳'}
          </span>
        ))}
      </motion.div>
      <motion.div className="absolute" style={{ left: '36%', bottom: '12%' }} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.3, repeat: Infinity }}>
        <span className="fl-e" style={{ position: 'static', display: 'inline-block', fontSize: 62, transform: 'scaleX(-1)' }}>🚙</span>
      </motion.div>
      <div className="absolute right-[8%] top-[26%] rotate-3 rounded-md border-[3px] border-[#14213d] bg-[#2f6e4a] px-2 py-1 text-[12px] font-black text-white shadow-[3px_3px_0_#14213d]">EVERGLADES CITY →</div>
    </>
  ),
  airboat: () => (
    <>
      <Sun top="6%" right="72%" size={44} />
      <div className="absolute inset-x-0 top-[30%] flex justify-around text-[42px]">
        {['🌿', '🌳', '🌿', '🌳', '🌿'].map((c, i) => (
          <motion.span key={i} animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 2 + i * 0.3, repeat: Infinity }}>
            {c}
          </motion.span>
        ))}
      </div>
      <Waves bottom="0%" h={200} color="#2f8f8a" />
      {/* Alligator taucht auf */}
      <motion.div className="absolute bottom-[8%]" style={{ right: '-10%' }} animate={{ x: [0, -120, -120, 0], y: [30, 0, 0, 30] }} transition={{ duration: 6, repeat: Infinity, times: [0, 0.3, 0.7, 1] }}>
        <Gator w={130} />
      </motion.div>
      <motion.div className="absolute bottom-[22%]" initial={{ x: -260 }} animate={{ x: [-260, 40, 20, 40] }} transition={{ duration: 2.6, times: [0, 0.6, 0.8, 1] }}>
        <motion.div animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }} transition={{ duration: 0.5, repeat: Infinity }}>
          <svg width="230" height="115" viewBox="0 0 230 115" style={{ overflow: 'visible' }}>
            <path d="M10 72 L210 72 L188 98 L32 98 Z" fill="#f4f4fb" stroke="#14213d" strokeWidth="4" />
            <rect x="60" y="48" width="50" height="24" rx="4" fill="#ff8a6b" stroke="#14213d" strokeWidth="4" />
            <text x="64" y="44" fontSize="28">🧑‍🤝‍🧑</text>
            <rect x="158" y="14" width="8" height="60" fill="#14213d" />
            <circle cx="162" cy="38" r="32" fill="rgba(255,255,255,.35)" stroke="#14213d" strokeWidth="4" />
            <motion.g style={{ originX: '162px', originY: '38px' }} animate={{ rotate: 360 }} transition={{ duration: 0.18, repeat: Infinity, ease: 'linear' }}>
              <rect x="159" y="8" width="6" height="60" rx="3" fill="#6b7280" />
            </motion.g>
          </svg>
          {/* Gischt hinter dem Boot */}
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span key={i} className="absolute h-3 w-3 rounded-full bg-white" style={{ left: 0, top: 80 }} animate={{ x: [0, -50 - i * 14], y: [0, -20 - i * 6, 10], opacity: [1, 0.8, 0], scale: [1, 1.6, 0.6] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }} />
          ))}
        </motion.div>
      </motion.div>
      <E c="🦩" size={34} style={{ top: '12%', left: 0 }} animate={{ x: [420, -60] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} />
      <motion.div className="fl-pow" style={{ right: '5%', top: '14%' }} animate={{ scale: [1, 1.15, 1], rotate: [-4, 4, -4] }} transition={{ duration: 0.5, repeat: Infinity }}>
        BRRRMMM!
      </motion.div>
    </>
  ),
  discover: () => <Discover />,
  hold: () => (
    <>
      <Sun top="6%" right="8%" size={44} />
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[#d9c48f]" />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span key={i} className="absolute text-[24px]" style={{ left: `${20 + i * 14}%`, bottom: '62%' }} animate={{ y: [0, -40], opacity: [0, 1, 0], scale: [0.6, 1.2] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}>
          💚
        </motion.span>
      ))}
      <motion.div className="absolute" style={{ left: '50%', top: '38%', marginLeft: -100 }} animate={{ rotate: [-3, 3, -3], y: [0, -4, 0] }} transition={{ duration: 2, repeat: Infinity }}>
        <Gator w={200} />
      </motion.div>
      <E c="🫴" size={56} style={{ left: '22%', top: '47%' }} />
      <E c="🫴" size={56} style={{ right: '22%', top: '47%' }} />
      <div className="fl-bubble" style={{ left: '8%', top: '10%' }}>
        Darf ich mal halten? 🥹
      </div>
    </>
  ),
  lunch: () => (
    <>
      <div className="absolute inset-x-0 bottom-0 h-[40%] bg-[#e4c79a]" />
      <div className="absolute bottom-[26%] left-1/2 h-20 w-56 -translate-x-1/2 rounded-[50%] border-4 border-[#14213d] bg-white" />
      <E c="🦀" size={72} style={{ left: '50%', bottom: '32%', marginLeft: -36 }} animate={{ rotate: [-12, 12, -12], y: [0, -8, 0] }} transition={{ duration: 0.8, repeat: Infinity }} />
      <E c="🍋" size={34} style={{ left: '26%', bottom: '30%' }} />
      <E c="🍤" size={40} style={{ right: '24%', bottom: '30%' }} animate={{ rotate: [0, 15, 0] }} transition={{ duration: 1.2, repeat: Infinity }} />
      <div className="fl-bubble" style={{ left: '14%', top: '14%' }}>
        Stone Crab? Lecker! 😋
      </div>
    </>
  ),
  post: () => (
    <>
      <Sun top="8%" right="8%" size={46} />
      <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[#b9c46a]" />
      <div className="absolute bottom-[26%] left-1/2 -translate-x-1/2">
        <div className="mx-auto h-0 w-0 border-x-[46px] border-b-[30px] border-x-transparent border-b-[#c8263a]" />
        <div className="h-16 w-[92px] border-4 border-[#14213d] bg-white">
          <div className="mt-1 text-center text-[8px] font-black text-[#14213d]">U.S. POST OFFICE</div>
          <div className="mx-auto mt-1 h-7 w-5 bg-[#4366c6]" />
        </div>
      </div>
      {[0, 1, 2, 3].map((i) => (
        <E key={i} c="✉️" size={26} style={{ left: '48%', bottom: '40%' }} animate={{ x: [0, (i - 1.5) * 70], y: [0, -120 - i * 10], opacity: [0, 1, 0], rotate: [0, 30 * (i - 1.5)] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }} />
      ))}
      <div className="fl-bubble" style={{ left: '8%', top: '14%' }}>
        So winzig! 📮
      </div>
    </>
  ),
  gators: () => (
    <>
      <Sun top="6%" right="10%" size={44} />
      <Waves bottom="0%" h={170} color="#3e7d5a" />
      <div className="absolute inset-x-0 bottom-[42%] h-4 border-y-4 border-[#14213d] bg-[repeating-linear-gradient(90deg,#a0703f_0_16px,#8a5a34_16px_18px)]" />
      {[0, 1, 2].map((i) => (
        <motion.div key={i} className="absolute" style={{ bottom: `${6 + i * 11}%`, left: 0 }} animate={{ x: i % 2 ? [400, -170] : [-170, 400] }} transition={{ duration: 10 + i * 2, repeat: Infinity, ease: 'linear', delay: i * 1.5 }}>
          <Gator w={110 + i * 20} flip={i % 2 === 1} delay={i * 0.5} />
        </motion.div>
      ))}
      <E c="🙈" size={38} style={{ left: '18%', bottom: '47%' }} animate={{ y: [0, -6, 0] }} transition={{ duration: 1, repeat: Infinity }} />
      <E c="📸" size={38} style={{ left: '62%', bottom: '47%' }} animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 1, repeat: Infinity }} />
      <motion.div className="fl-pow" style={{ left: '8%', top: '10%', fontSize: 26 }} animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
        SCHNAPP!
      </motion.div>
    </>
  ),
  dinner: () => (
    <>
      <motion.div className="absolute left-1/2 h-24 w-24 -translate-x-1/2 rounded-full bg-[#ff9a5c] shadow-[0_0_60px_20px_rgba(255,140,90,.7)]" initial={{ top: '14%' }} animate={{ top: '44%' }} transition={{ duration: 6, ease: 'easeInOut' }} />
      <Waves bottom="0%" h={150} color="#3a3f8f" />
      <E c="🍽️" size={56} style={{ left: '12%', bottom: '28%' }} />
      <E c="🦐" size={44} style={{ left: '40%', bottom: '30%' }} animate={{ rotate: [-10, 10, -10] }} transition={{ duration: 1.4, repeat: Infinity }} />
      <E c="❤️" size={40} style={{ right: '14%', bottom: '32%' }} animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
    </>
  ),
  fact: ({ icon }) => (
    <>
      <motion.div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2" style={{ background: 'repeating-conic-gradient(rgba(255,255,255,.22) 0 8deg, transparent 8deg 20deg)' }} animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }} />
      <E c={icon} size={110} style={{ left: '50%', top: '34%', marginLeft: -55, marginTop: -55 }} animate={{ scale: [1, 1.12, 1], rotate: [-6, 6, -6] }} transition={{ duration: 2, repeat: Infinity }} />
    </>
  ),
}

const DAY1 = '#ff8a6b'
const DAY2 = '#2f8f8a'
const STEPS = [
  { day: 1, label: 'Tag 1 · Sa, 2. Januar', time: 'Morgens', title: 'Ab zum Flughafen ✈️', text: 'Koffer gepackt, Pässe in der Hand – und los Richtung Sonne! Mittags landen wir in Fort Myers und holen unseren Mietwagen.', scene: 'photo', img: './media/florida/airport.jpg', pow: 'LET’S GO!', powPos: { right: '6%', top: '8%' }, bg: 'linear-gradient(180deg,#8fd3f4,#ffe7a8)', color: DAY1 },
  { day: 1, label: 'Tag 1 · Sa, 2. Januar', time: 'Nachmittags', title: 'Küstenstraße & Lovers Key 🚗', text: 'Der schöne Weg zum Hotel: Fenster runter, Musik an, erster Stopp am Lovers Key State Park.', scene: 'coast', bg: 'linear-gradient(180deg,#7fd1e8,#c6f1ff)', color: DAY1 },
  { day: 1, label: 'Tag 1 · Sa, 2. Januar', time: 'Danach', title: 'Barefoot Beach 🏖️', text: 'Schuhe aus, Füße in den Sand – unser erster Strand in Florida.', scene: 'beach', bg: 'linear-gradient(180deg,#9ee3f7,#e6fbff)', color: DAY1 },
  { day: 1, label: 'Tag 1 · Sa, 2. Januar', time: 'Späterer Nachmittag', title: 'Check-in in Naples 🏨', text: 'Ankunft im La Quinta Inn & Suites Naples Downtown – kurz frisch machen und ankommen.', scene: 'hotel', bg: 'linear-gradient(180deg,#a7d8ff,#e8f6ff)', color: DAY1 },
  { day: 1, label: 'Tag 1 · Sa, 2. Januar', time: 'Abends', title: 'Sonnenuntergang & Cocktails 🌅', text: 'Sunset in Naples, richtig gut essen gehen, auf unseren Trip anstoßen – und danach noch durch die Stadt bummeln.', scene: 'photo', img: './media/florida/sunset.jpg', pow: 'CHEERS!', powPos: { left: '8%', top: '8%' }, bg: 'linear-gradient(180deg,#ff8a6b,#ffcc5c 60%,#ffe7a8)', color: DAY1 },
  { day: 1, label: 'Fun Fact', time: '💡 Wusstest du?', title: 'Warum „Sunshine State“?', text: 'Florida hat so viele Sonnentage, dass es seit 1970 ganz offiziell „The Sunshine State“ heißt – das steht sogar auf den Nummernschildern. ☀️', scene: 'fact', icon: '☀️', bg: 'linear-gradient(160deg,#ffcc5c,#ff8a6b)', color: '#ff8a6b', fact: true },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: '08:00 Uhr', title: 'Frühstück 🥞', text: 'Pancakes, Eiskaffee, Sonne – erst mal gemütlich in Naples frühstücken.', scene: 'photo', img: './media/florida/breakfast.jpg', bubble: 'Guten Morgen! 🥰', bg: 'linear-gradient(180deg,#ffe7a8,#fff6dc)', color: DAY2 },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: '08:45 Uhr', title: 'Ab in die Everglades 🚙', text: 'Knapp eine Stunde Fahrt nach Everglades City – vorbei an Sumpfgras und Zypressen.', scene: 'glades', bg: 'linear-gradient(180deg,#9fd8e8,#e6f6d8)', color: DAY2 },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: '10:00 Uhr', title: 'Airboat-Tour! 🌿', text: 'Mit dem Propellerboot übers Wasser rasen und durch die Mangroven-Tunnel gleiten – Kopfhörer auf, festhalten! Jacke mitnehmen, morgens ist es windig.', scene: 'photo', img: './media/florida/airboat.jpg', pow: 'BRRRMMM!', powPos: { right: '5%', top: '6%' }, spray: true, bg: 'linear-gradient(180deg,#8fd3f4,#c9f1e4)', color: DAY2 },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: 'Unterwegs', title: 'Wer begegnet uns? 👀', text: 'In den Everglades wohnen nicht nur Alligatoren. Tipp auf die Büsche und finde alle 6 wilden Tiere!', scene: 'discover', bg: 'linear-gradient(180deg,#a7e0d0,#e6f6d8)', color: DAY2 },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: '12:15 Uhr', title: 'Essen in den Everglades 🦀', text: 'Mittagessen direkt in Everglades City – im Januar ist Stone-Crab-Saison.', scene: 'lunch', bg: 'linear-gradient(180deg,#ffe2b8,#fff3de)', color: DAY2 },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: '13:50 Uhr', title: 'Ochopee Post Office 📮', text: 'Foto-Stopp am kleinsten Postamt der USA – kaum größer als ein Gartenhäuschen.', scene: 'photo', img: './media/florida/post.jpg', bubble: 'So winzig! 📮', bg: 'linear-gradient(180deg,#a7d8ff,#eaf7ff)', color: DAY2 },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: 'Nachmittags', title: 'Alligatoren gucken 🐊', text: 'Vom Steg aus schauen wir den Alligatoren ganz nah zu … und hoffentlich bleibt er da unten. 😅', scene: 'gatorPhoto', bg: 'linear-gradient(180deg,#9fd8c8,#e6f6d8)', color: DAY2 },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: 'Highlight', title: 'Einen kleinen halten? 🥹', text: 'Bei vielen Airboat-Touren gibt es eine Alligator-Show – mit etwas Glück dürfen wir sogar einen Baby-Alligator auf den Arm nehmen!', scene: 'photo', video: './media/florida/hold.mp4', bubble: 'Darf ich mal halten? 🥹', bg: 'linear-gradient(180deg,#ffe7a8,#e6f6d8)', color: DAY2 },
  { day: 2, label: 'Fun Fact', time: '💡 Wusstest du?', title: 'Alligator UND Krokodil', text: 'Südflorida ist der einzige Ort der Welt, an dem Alligatoren und Krokodile wild nebeneinander leben. 🐊🐊', scene: 'fact', icon: '🐊', bg: 'linear-gradient(160deg,#2f8f8a,#9fd8c8)', color: DAY2, fact: true },
  { day: 2, label: 'Tag 2 · So, 3. Januar', time: '18:15 Uhr', title: 'Sunset am Naples Pier 🌅', text: 'Sonnenuntergang am Pier – und danach Abendessen, z. B. in Tin City.', scene: 'dinner', bg: 'linear-gradient(180deg,#ff8a6b,#c8609a 60%,#4366c6)', color: DAY2 },
]

function Story({ onClose, onDone }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const step = STEPS[i]
  const Scene = SCENES[step.scene]
  const showDay2 = i > 0 && STEPS[i - 1].day === 1 && step.day === 2

  const next = useCallback(() => {
    playSound('clicks', 0.4)
    if (i >= STEPS.length - 1) return onDone()
    setDir(1)
    setI((n) => n + 1)
  }, [i, onDone])
  const prev = () => {
    if (i === 0) return
    setDir(-1)
    setI((n) => n - 1)
  }

  return (
    <motion.div className="fixed inset-0 z-[90] flex flex-col bg-[#14213d] text-[#14213d]" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <motion.div className="absolute inset-0" animate={{ background: step.bg }} transition={{ duration: 0.8 }} />
      <div className="fl-dots" />
      {/* Fortschritt */}
      <div className="relative z-10 flex gap-1 px-3 pt-[max(12px,env(safe-area-inset-top))]">
        {STEPS.map((s, k) => (
          <div key={k} className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#14213d]/20">
            <motion.div className="h-full rounded-full" style={{ background: s.color }} animate={{ width: k <= i ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
          </div>
        ))}
      </div>
      <div className="relative z-10 flex items-center justify-between px-3 pt-2">
        <span className="rounded-full border-2 border-[#14213d] bg-white px-3 py-1 text-[12px] font-black shadow-[2px_2px_0_#14213d]">{step.label}</span>
        <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#14213d] bg-white shadow-[2px_2px_0_#14213d]" aria-label="Schließen">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={i} custom={dir} className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, x: dir * 120, rotate: dir * 3 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -dir * 120, rotate: -dir * 3 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }}>
            {/* Comic-Panel */}
            <div className="fl-panel min-h-0 flex-1" style={{ background: step.bg }}>
              <Scene icon={step.icon} img={step.img} video={step.video} pow={step.pow} bubble={step.bubble} powPos={step.powPos} spray={step.spray} />
              {!step.img && !step.video && step.scene !== 'gatorPhoto' && <div className="fl-dots" />}
              {showDay2 && (
                <motion.div className="absolute inset-0 z-10 grid place-items-center bg-[#14213d]" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 1.4, duration: 0.6 }} style={{ pointerEvents: 'none' }}>
                  <motion.div className="text-center text-white" initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
                    <div className="text-[54px]">🌙 → ☀️</div>
                    <div className="mt-2 font-hand text-[40px] font-bold">Tag 2: Everglades!</div>
                  </motion.div>
                </motion.div>
              )}
            </div>
            {/* Text-Karte */}
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: showDay2 ? 1.6 : 0.25 }} className={`mt-4 rounded-[20px] border-4 border-[#14213d] p-4 shadow-[5px_6px_0_#14213d] ${step.fact ? 'bg-[#fff6c9]' : 'bg-white'}`}>
              <span className="inline-block rounded-full px-2.5 py-0.5 text-[12px] font-black text-white" style={{ background: step.color }}>
                {step.time}
              </span>
              <div className="mt-1.5 text-[21px] font-black leading-tight">{step.title}</div>
              <div className="mt-1 text-[14.5px] font-semibold leading-snug text-[#14213d]/85">{step.text}</div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-3 flex gap-2">
          <button type="button" onClick={prev} disabled={i === 0} className="grid h-14 w-14 place-items-center rounded-2xl border-4 border-[#14213d] bg-white shadow-[3px_3px_0_#14213d] disabled:opacity-40" aria-label="Zurück">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <motion.button type="button" onClick={next} whileTap={{ scale: 0.96, y: 2 }} className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl border-4 border-[#14213d] text-[18px] font-black text-white shadow-[3px_3px_0_#14213d]" style={{ background: step.color }}>
            {i >= STEPS.length - 1 ? 'Zum Finale 🎉' : 'Weiter'} <ChevronRight className="h-6 w-6" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}

export default function FloridaDay1Door({ door }) {
  const music = useMusic()
  const [phase, setPhase] = useState('pass') // pass → flying → story → final
  const [temp, setTemp] = useState(-4)
  const [checked, setChecked] = useState([false, false, false])
  const loopRef = useRef(null)
  const done = checked.every(Boolean)

  // Musik: eigener Florida-Loop, beim Verlassen zurück zur Weihnachtsmusik
  useEffect(
    () => () => {
      loopRef.current?.pause()
      music.resumeFromMedia()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const board = () => {
    if (phase !== 'pass') return
    unlockSounds()
    music.play()
    music.pauseForMedia()
    if (!loopRef.current) {
      const a = new Audio(LOOP)
      a.loop = true
      a.volume = 0.8
      loopRef.current = a
    }
    loopRef.current.play().catch(() => {})
    playSound('whoosh')
    navigator.vibrate?.(40)
    setPhase('flying')
    setTimeout(() => setPhase('story'), 2200)
  }

  useEffect(() => {
    if (phase !== 'flying') return undefined
    let t = -4
    const id = setInterval(() => {
      t += 1
      setTemp(t)
      if (t >= 26) clearInterval(id)
    }, 1500 / 30)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (!done) return
    playSound('sparkle')
    const colors = ['#1fb5b0', '#ff8a6b', '#ffcc5c', '#ffffff']
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, colors })
    setTimeout(() => confetti({ particleCount: 80, spread: 140, startVelocity: 25, origin: { y: 0.4 }, colors }), 400)
  }, [done])

  const sunny = phase !== 'pass'

  return (
    <DoorLayout door={door}>
      <style>{CSS}</style>
      <div className="mx-auto w-full max-w-[420px]">
        <div className="relative overflow-hidden rounded-[26px] shadow-[3px_4px_0_rgb(var(--ink-rgb))]">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#141a33 0%,#2c3458 55%,#4366c6 100%)' }} />
          <motion.div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#1fb5b0 0%,#ff8a6b 55%,#ffcc5c 100%)' }} initial={{ opacity: 0 }} animate={{ opacity: sunny ? 1 : 0 }} transition={{ duration: 1.6 }} />
          {!sunny &&
            [...Array(18)].map((_, i) => (
              <motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-white/80" style={{ left: `${(i * 37) % 100}%` }} initial={{ y: -10 }} animate={{ y: 700 }} transition={{ duration: 5 + (i % 4), repeat: Infinity, delay: i * 0.3, ease: 'linear' }} />
            ))}

          <div className="relative px-4 py-6">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-white/20 px-4 py-1.5 text-[15px] font-extrabold text-white backdrop-blur">{temp >= 26 ? '26°C ☀️' : `${temp}°C ${temp < 5 ? '❄️' : '🌤️'}`}</div>
            </div>

            {phase !== 'final' ? (
              <div className="relative">
                <motion.div initial={{ y: 30, opacity: 0, rotate: -2 }} animate={{ y: 0, opacity: 1, rotate: 0 }} className="relative overflow-hidden rounded-[22px] bg-white/95 text-[#14213d] shadow-2xl">
                  <div className="flex items-center justify-between bg-[#14213d] px-4 py-3 text-white">
                    <span className="text-[12px] font-extrabold tracking-[.18em]">BOARDING PASS • FLORIDA TRIP</span>
                    <Plane className="h-5 w-5" />
                  </div>
                  <div className="space-y-3 px-4 py-4">
                    <div>
                      <div className="text-[10px] font-extrabold tracking-[.2em] text-[#14213d]/50">DATUM</div>
                      <div className="text-[17px] font-black">SAMSTAG, 02. JANUAR</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-extrabold tracking-[.2em] text-[#14213d]/50">ROUTE</div>
                      <div className="text-[19px] font-black">WINTER ❄ ✈ FLORIDA 🌴</div>
                    </div>
                    <div className="flex justify-between">
                      <div>
                        <div className="text-[10px] font-extrabold tracking-[.2em] text-[#14213d]/50">PASSAGIERE</div>
                        <div className="text-[17px] font-black">Angelina &amp; Maxi</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-extrabold tracking-[.2em] text-[#14213d]/50">PROGRAMM</div>
                        <div className="text-[17px] font-black">Tag 1 + 2</div>
                      </div>
                    </div>
                  </div>
                  <div className="relative border-t-2 border-dashed border-[#14213d]/25">
                    <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#2c3458]" />
                    <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#2c3458]" />
                  </div>
                  <div className="flex items-center gap-3 px-4 py-4">
                    <div className="h-10 flex-1 rounded bg-[repeating-linear-gradient(90deg,#14213d_0_2px,transparent_2px_4px,#14213d_4px_7px,transparent_7px_9px)] opacity-80" />
                    <motion.button type="button" onClick={board} disabled={phase !== 'pass'} whileTap={{ scale: 0.95 }} animate={phase === 'pass' ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.3, repeat: Infinity }} className="rounded-2xl bg-[#ff8a6b] px-4 py-3 text-[16px] font-extrabold text-white shadow-lg disabled:opacity-60">
                      ✈ Boarding starten
                    </motion.button>
                  </div>
                </motion.div>
                {phase === 'flying' && (
                  <div className="pointer-events-none absolute inset-0">
                    <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full">
                      <motion.path d="M 10 180 Q 150 -20 290 60" fill="none" stroke="white" strokeWidth="3" strokeDasharray="6 8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.5, ease: 'easeInOut' }} />
                    </svg>
                    <motion.div className="absolute text-[36px]" style={{ offsetPath: 'path("M 10 180 Q 150 -20 290 60")', offsetRotate: 'auto' }} initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: '100%' }} transition={{ duration: 1.5, ease: 'easeInOut' }}>
                      ✈️
                    </motion.div>
                    <motion.div className="absolute right-0 top-4 text-[40px]" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8 }}>
                      🌴
                    </motion.div>
                  </div>
                )}
                {phase === 'story' && (
                  <button type="button" onClick={() => setPhase('story')} className="mt-4 w-full rounded-2xl bg-white/90 py-3 text-[16px] font-black text-[#14213d]">
                    ▶ Programm nochmal öffnen
                  </button>
                )}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-center font-hand text-[34px] font-bold leading-none text-white drop-shadow">Ready for Takeoff? 🛫</h2>
                <div className="mt-4 rounded-2xl bg-white/90 p-4 text-[#14213d] shadow-xl">
                  <div className="space-y-2">
                    {CHECKS.map((c, k) => (
                      <motion.button key={c} type="button" whileTap={{ scale: 0.97 }} onClick={() => {
                        playSound('clicks', 0.5)
                        setChecked((arr) => arr.map((v, j) => (j === k ? !v : v)))
                      }} className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left text-[14px] font-bold transition-colors ${checked[k] ? 'border-[#1fb5b0] bg-[#1fb5b0]/15' : 'border-[#14213d]/15'}`}>
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${checked[k] ? 'border-[#1fb5b0] bg-[#1fb5b0] text-white' : 'border-[#14213d]/30'}`}>{checked[k] && <Check className="h-4 w-4" strokeWidth={3} />}</span>
                        {c}
                      </motion.button>
                    ))}
                  </div>
                </div>
                <AnimatePresence>
                  {done && (
                    <motion.div key="go" initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} className="mt-4 rounded-2xl bg-gradient-to-br from-[#ffcc5c] to-[#ff8a6b] p-4 text-center text-white shadow-[0_0_35px_rgba(255,204,92,.8)]">
                      <div className="font-hand text-[30px] font-bold leading-tight">Let’s go! Am 2. Januar geht’s richtig rund 🌴✨</div>
                      <div className="mt-1 text-[13px] font-semibold text-white/95">(Und die Everglades warten schon auf uns!)</div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <button type="button" onClick={() => setPhase('story')} className="mt-4 w-full text-center text-[13px] font-bold text-white underline underline-offset-2">
                  Programm nochmal ansehen
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
      <AnimatePresence>{phase === 'story' && <Story key="story" onClose={() => setPhase('final')} onDone={() => setPhase('final')} />}</AnimatePresence>
    </DoorLayout>
  )
}
