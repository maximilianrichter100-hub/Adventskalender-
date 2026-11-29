import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Check, Lock } from 'lucide-react'
import { DOOR_PLACEMENTS } from './layout'
import { GiftBox } from './parts'
import { atmos } from './atmos'

const GIFT_COLORS = ['#c0392b', '#2f7a4a', '#2b4c7e', '#8e44ad']

const STATE_STYLE = {
  locked: { glass: '#26324d', emissive: '#1a2440', intensity: 0.25 },
  available: { glass: '#ffcf7a', emissive: '#ffae3d', intensity: 2.0 },
  opened: { glass: '#fff1cf', emissive: '#ffe2a6', intensity: 1.35 },
}

const _v = new THREE.Vector3()
const _n = new THREE.Vector3()

function Door3D({ placement, state, onClick, wobbleSignal }) {
  const { pos, normal, kind, day } = placement
  const group = useRef()
  const glassMat = useRef()
  const labelRef = useRef()
  const wobble = useRef({ t: 0, last: 0 })
  const style = STATE_STYLE[state]
  const rotYv = Math.atan2(normal[0], normal[2])
  const isGift = kind !== 'window'
  const size = kind === 'giftBig' ? 1.0 : 0.6
  const giftColor = GIFT_COLORS[day % GIFT_COLORS.length]

  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime
    // Wackeln bei gesperrtem Türchen
    if (wobbleSignal.current[day] && wobbleSignal.current[day] !== wobble.current.last) {
      wobble.current.last = wobbleSignal.current[day]
      wobble.current.t = 0.7
    }
    if (group.current) {
      if (wobble.current.t > 0) {
        wobble.current.t = Math.max(0, wobble.current.t - dt)
        const k = wobble.current.t / 0.7
        group.current.rotation.z = Math.sin(t * 38) * 0.12 * k
      } else group.current.rotation.z = 0
    }
    // Leuchten
    if (glassMat.current) {
      let i = style.intensity
      if (state === 'available') i *= 0.75 + (Math.sin(t * 3.2 + day) + 1) * 0.35
      glassMat.current.emissiveIntensity = i * (state === 'locked' ? 1 : atmos.glow)
    }
    // Nummer ausblenden, wenn das Fenster von der Kamera wegzeigt
    if (labelRef.current && !isGift) {
      _v.set(camera.position.x - pos[0], camera.position.y - pos[1], camera.position.z - pos[2]).normalize()
      _n.set(normal[0], normal[1], normal[2])
      const facing = _v.dot(_n)
      const o = THREE.MathUtils.clamp((facing - 0.05) * 5, 0, 1)
      labelRef.current.style.opacity = String(o)
      labelRef.current.style.pointerEvents = o > 0.3 ? 'auto' : 'none'
    }
  })

  const handle = (e) => {
    e.stopPropagation?.()
    onClick(placement)
  }

  const groundPos = isGift ? [pos[0], pos[1] - size / 2, pos[2]] : pos
  const labelY = isGift ? size + 0.38 : 0

  return (
    <group position={groundPos} rotation={[0, rotYv, 0]}>
      <group ref={group}>
        {isGift ? (
          <group onClick={handle}>
            <GiftBox size={size} color={state === 'locked' ? '#5b6378' : giftColor} materialRef={glassMat} />
          </group>
        ) : (
          <group onClick={handle}>
            {/* Rahmen */}
            <mesh position={[0, 0, -0.01]}>
              <boxGeometry args={[0.7, 0.8, 0.07]} />
              <meshStandardMaterial color="#3b2416" roughness={0.8} />
            </mesh>
            {/* Glas */}
            <mesh position={[0, 0, 0.03]}>
              <planeGeometry args={[0.56, 0.66]} />
              <meshStandardMaterial ref={glassMat} color={style.glass} emissive={style.emissive} emissiveIntensity={style.intensity} toneMapped={false} />
            </mesh>
            {/* Sprossen */}
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[0.04, 0.66, 0.02]} />
              <meshStandardMaterial color="#3b2416" />
            </mesh>
            <mesh position={[0, 0.02, 0.04]}>
              <boxGeometry args={[0.56, 0.04, 0.02]} />
              <meshStandardMaterial color="#3b2416" />
            </mesh>
            {/* Schnee-Fensterbank */}
            <mesh position={[0, -0.43, 0.06]}>
              <boxGeometry args={[0.8, 0.08, 0.18]} />
              <meshStandardMaterial color="#f6fbff" roughness={0.7} />
            </mesh>
          </group>
        )}
        <Html position={[0, labelY, isGift ? 0 : 0.12]} center distanceFactor={9} zIndexRange={[10, 0]} wrapperClass="door-label-wrap">
          <button ref={labelRef} type="button" onClick={handle} className={`door-label door-${state}`} aria-label={`Türchen ${day}`}>
            <span className="door-num">{day}</span>
            {state === 'locked' && <Lock className="door-icon" strokeWidth={2.6} />}
            {state === 'opened' && <Check className="door-icon" strokeWidth={3} />}
          </button>
        </Html>
      </group>
    </group>
  )
}

export function Doors({ getState, onDoorClick, wobbleSignal }) {
  return DOOR_PLACEMENTS.map((p) => (
    <Door3D key={p.day} placement={p} state={getState(p.day)} onClick={onDoorClick} wobbleSignal={wobbleSignal} />
  ))
}

// ---------- „Türchen finden“: goldener Leuchtring + Lichtstrahl ----------
export function Highlight({ highlight }) {
  const group = useRef()
  const ring = useRef()
  const beamMat = useRef()
  const ringMat = useRef()
  const light = useRef()
  const placement = useMemo(() => (highlight ? DOOR_PLACEMENTS.find((p) => p.day === highlight.day) : null), [highlight])

  useFrame(({ clock }) => {
    if (!group.current) return
    if (!highlight || !placement) {
      group.current.visible = false
      return
    }
    const remaining = highlight.until - performance.now()
    if (remaining <= 0) {
      group.current.visible = false
      return
    }
    group.current.visible = true
    const fade = Math.min(1, remaining / 800) * Math.min(1, (5000 - remaining) / 300 + 0.2)
    const t = clock.elapsedTime
    if (ring.current) {
      const s = 1 + Math.sin(t * 5) * 0.12
      ring.current.scale.set(s, s, s)
      ring.current.rotation.z = t * 1.5
    }
    if (ringMat.current) ringMat.current.opacity = 0.95 * fade
    if (beamMat.current) beamMat.current.opacity = (0.28 + Math.sin(t * 6) * 0.06) * fade
    if (light.current) light.current.intensity = 8 * fade
  })

  if (!placement) return null
  const { pos, normal, kind } = placement
  const rotYv = Math.atan2(normal[0], normal[2])
  const isGift = kind !== 'window'

  return (
    <group ref={group} position={pos} visible={false}>
      <group rotation={[isGift ? -Math.PI / 2 : 0, isGift ? 0 : rotYv, 0]} position={isGift ? [0, -pos[1] + 0.05, 0] : [normal[0] * 0.15, 0, normal[2] * 0.15]}>
        <mesh ref={ring}>
          <torusGeometry args={[isGift ? (kind === 'giftBig' ? 1.0 : 0.7) : 0.62, 0.045, 12, 64]} />
          <meshBasicMaterial ref={ringMat} color="#ffd27a" transparent toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, 7, 0]}>
        <cylinderGeometry args={[0.32, 0.5, 14, 24, 1, true]} />
        <meshBasicMaterial ref={beamMat} color="#ffd27a" transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <pointLight ref={light} color="#ffd27a" intensity={8} distance={5} position={[normal[0] * 0.8, 0.3, normal[2] * 0.8]} />
    </group>
  )
}
