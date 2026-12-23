import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Lock } from 'lucide-react'
import { getDoor } from '../lib/doors'
import { daysUntilDoor, isDoorUnlocked } from '../lib/time'
import { useApp } from '../context/AppContext'
import { useMusic } from '../context/MusicContext'
import Day1VideoScratch from './doors/Day1VideoScratch'
import Day2Vlog from './doors/Day2Vlog'
import Day3Quiz from './doors/Day3Quiz'
import PackingListDoor from './doors/PackingListDoor'
import SnowGlobeDoor from './doors/SnowGlobeDoor'
import NikolausDoor from './doors/NikolausDoor'
import CardDoor from './doors/CardDoor'
import FloridaDay1Door from './doors/FloridaDay1Door'
import LaterDoor from './doors/LaterDoor'
import PrankRankingDoor from './doors/PrankRankingDoor'
import StickerWheelDoor from './doors/StickerWheelDoor'
import FortuneCookieDoor from './doors/FortuneCookieDoor'
import LongDistancePhotoboothDoor from './doors/LongDistancePhotoboothDoor'
import RankingDuelDoor from './doors/RankingDuelDoor'
import TannenzauberDoor from './doors/TannenzauberDoor'
import MiamiDay2Door from './doors/MiamiDay2Door'
import WhoOfUsDoor from './doors/WhoOfUsDoor'
import LoveNoteDoor from './doors/LoveNoteDoor'
import CarePackageDoor from './doors/CarePackageDoor'
import FlowerShopDoor from './doors/FlowerShopDoor'
import AirHockeyDoor from './doors/AirHockeyDoor'
import BucketListDoor from './doors/BucketListDoor'
import StarsDoor from './doors/StarsDoor'
import FinaleDoor from './doors/FinaleDoor'
import { ComingSoonPage, MemoryPage, TicketPage } from './doors/TemplatePages'

// Seiten nach Typ (aus doors.json)
const BY_TYPE = {
  'video-scratch': Day1VideoScratch,
  vlog: Day2Vlog,
  quiz: Day3Quiz,
  packing: PackingListDoor,
  snowglobe: SnowGlobeDoor,
  nikolaus: NikolausDoor,
  card: CardDoor,
  florida1: FloridaDay1Door,
  later: LaterDoor,
  prankranking: PrankRankingDoor,
  stickerwheel: StickerWheelDoor,
  fortunecookie: FortuneCookieDoor,
  photobooth: LongDistancePhotoboothDoor,
  rankingduel: RankingDuelDoor,
  tannenzauber: TannenzauberDoor,
  miami2: MiamiDay2Door,
  whoofus: WhoOfUsDoor,
  lovenote: LoveNoteDoor,
  carepackage: CarePackageDoor,
  flowershop: FlowerShopDoor,
  airhockey: AirHockeyDoor,
  bucketlist: BucketListDoor,
  stars: StarsDoor,
  finale: FinaleDoor,
  ticket: TicketPage,
  memory: MemoryPage,
  comingsoon: ComingSoonPage,
}

// Optional: eigene Seite für einen bestimmten Tag (z. B. 24: MyFinalePage)
const BY_DAY = {}

export default function DoorPage() {
  const { day } = useParams()
  const navigate = useNavigate()
  const door = getDoor(day)
  const app = useApp()
  const music = useMusic()
  const unlocked = door && isDoorUnlocked(door.day)

  useEffect(() => {
    if (door && unlocked) app.markOpened(door.day)
    window.scrollTo(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [door?.day, unlocked])

  // Beim Verlassen: Musik weiterlaufen lassen, falls sie für ein Video pausiert wurde
  useEffect(() => () => music.resumeFromMedia(), [music.resumeFromMedia])

  if (!door) {
    return <LockedNotice title="Dieses Türchen gibt es nicht" text="Zurück zur Winterwelt – dort warten 24 Türchen auf dich." onBack={() => navigate('/')} />
  }

  if (!unlocked) {
    const n = daysUntilDoor(door.day)
    return (
      <LockedNotice
        title={`Türchen ${door.day} ist noch zu`}
        text={`Geduld! Noch ${n} ${n === 1 ? 'Tag' : 'Tage'} – dann darfst du hier rein.`}
        onBack={() => navigate('/')}
      />
    )
  }

  const Page = BY_DAY[door.day] || BY_TYPE[door.type] || ComingSoonPage
  return <Page door={door} />
}

function LockedNotice({ title, text, onBack }) {
  return (
    <div className="door-page fixed inset-0 z-50 flex items-center justify-center px-6 text-ink">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="paper-card w-full max-w-sm rounded-[28px] p-7 text-center">
        <motion.div animate={{ rotate: [0, -10, 10, -6, 6, 0] }} transition={{ duration: 0.7, delay: 0.3 }} className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-accent/10">
          <Lock className="h-8 w-8 text-accent" />
        </motion.div>
        <h1 className="mt-4 font-hand text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-[15px] text-ink/75">{text}</p>
        <button type="button" onClick={onBack} className="btn-accent mt-6 w-full">
          <ArrowLeft className="h-4 w-4" /> Zurück zur Winterwelt
        </button>
      </motion.div>
    </div>
  )
}
