import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { BUILDINGS, STATIONS } from './layout'
import { CanvasSign, EntranceDoor, GableHouse, GiftBox, Smoke, StringLights, WarmLight } from './parts'
import { atmos } from './atmos'
import { getTripProgress } from '../../lib/time'

function Station({ id, children }) {
  const s = STATIONS[id]
  return (
    <group position={s.pos} rotation={[0, s.rotY, 0]}>
      {children}
    </group>
  )
}

// ---------- 1. Haupthaus „Angelina“ ----------
export function Village() {
  const b = BUILDINGS.village
  const front = b.d / 2 + 0.25
  const lightPts = useMemo(
    () => [
      [-b.w / 2 - 0.3, b.h + 0.02, front],
      [0, b.h + b.roof + 0.08, front],
      [b.w / 2 + 0.3, b.h + 0.02, front],
    ],
    [b, front],
  )
  return (
    <Station id="village">
      <GableHouse w={b.w} d={b.d} h={b.h} roof={b.roof} wall="#8b5a3a" roofColor="#6e2a2a">
        <EntranceDoor position={[0, 0.2, b.d / 2 + 0.02]} width={0.9} height={1.55} />
        {/* Vordach-Laternen */}
        <Lantern position={[-0.75, 1.7, b.d / 2 + 0.15]} />
        <Lantern position={[0.75, 1.7, b.d / 2 + 0.15]} />
        {/* Holzbalken */}
        <mesh position={[0, b.h - 0.05, b.d / 2 + 0.03]}>
          <boxGeometry args={[b.w + 0.1, 0.14, 0.08]} />
          <meshStandardMaterial color="#4a2e1c" />
        </mesh>
        <mesh position={[0, 1.75, b.d / 2 + 0.03]}>
          <boxGeometry args={[b.w + 0.1, 0.1, 0.06]} />
          <meshStandardMaterial color="#4a2e1c" />
        </mesh>
      </GableHouse>
      {/* Schornstein */}
      <mesh position={[1.3, 5.0, -0.8]}>
        <boxGeometry args={[0.6, 1.7, 0.6]} />
        <meshStandardMaterial color="#7b4b3a" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[1.3, 5.9, -0.8]}>
        <boxGeometry args={[0.75, 0.16, 0.75]} />
        <meshStandardMaterial color="#f5faff" />
      </mesh>
      <Smoke position={[1.3, 6.05, -0.8]} />
      {/* Dachschild ANGELINA */}
      <group position={[0, b.h + b.roof + 0.75, front - 0.35]}>
        <mesh position={[-1.2, -0.45, -0.05]}>
          <boxGeometry args={[0.08, 0.7, 0.08]} />
          <meshStandardMaterial color="#3b2416" />
        </mesh>
        <mesh position={[1.2, -0.45, -0.05]}>
          <boxGeometry args={[0.08, 0.7, 0.08]} />
          <meshStandardMaterial color="#3b2416" />
        </mesh>
        <CanvasSign text="ANGELINA" width={3.3} height={0.82} bulbs emissiveBoost={1.25} />
      </group>
      <StringLights points={lightPts} count={30} />
      <WarmLight position={[0, 2.2, b.d / 2 + 1.6]} intensity={7} distance={8} />
      <WarmLight position={[0, 5.2, front + 0.6]} intensity={3} distance={4} color="#ffd27a" />
      {/* Holzstapel & Schlitten-Deko */}
      <Sled position={[-3.6, 0, 1.6]} rotation={[0, 0.5, 0]} />
      <SnowMan position={[3.5, 0, 1.9]} />
    </Station>
  )
}

function Lantern({ position }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.16, 0.24, 0.16]} />
        <meshStandardMaterial color="#ffd27a" emissive="#ffb347" emissiveIntensity={2} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <coneGeometry args={[0.14, 0.1, 4]} />
        <meshStandardMaterial color="#222" />
      </mesh>
    </group>
  )
}

function Sled({ position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[1.2, 0.08, 0.55]} />
        <meshStandardMaterial color="#b23a3a" />
      </mesh>
      {[-0.24, 0.24].map((z) => (
        <mesh key={z} position={[0, 0.1, z]} rotation={[0, 0, 0]}>
          <boxGeometry args={[1.35, 0.05, 0.05]} />
          <meshStandardMaterial color="#d9b25a" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      <group position={[0.15, 0.36, 0]}>
        <GiftBox size={0.32} color="#2f7a4a" />
      </group>
    </group>
  )
}

function SnowMan({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]}>
        <sphereGeometry args={[0.45, 16, 12]} />
        <meshStandardMaterial color="#f8fbff" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <sphereGeometry args={[0.32, 16, 12]} />
        <meshStandardMaterial color="#f8fbff" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.44, 0]}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshStandardMaterial color="#f8fbff" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.44, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.04, 0.2, 8]} />
        <meshStandardMaterial color="#ff8a2a" />
      </mesh>
      <mesh position={[0, 1.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.05, 8, 20]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
      <mesh position={[0, 1.68, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.22, 16]} />
        <meshStandardMaterial color="#1c1c22" />
      </mesh>
      <mesh position={[0, 1.57, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.03, 16]} />
        <meshStandardMaterial color="#1c1c22" />
      </mesh>
    </group>
  )
}

// ---------- 2. Café & Postamt ----------
export function PostOffice() {
  const b = BUILDINGS.postoffice
  const cup = useRef()
  useFrame(({ clock }) => {
    if (cup.current) cup.current.emissiveIntensity = (1.6 + Math.sin(clock.elapsedTime * 2) * 0.3) * atmos.glow
  })
  return (
    <Station id="postoffice">
      <GableHouse w={b.w} d={b.d} h={b.h} roof={b.roof} wall="#a3302f" roofColor="#3d2a2a">
        <EntranceDoor position={[0, 0.2, b.d / 2 + 0.02]} width={0.72} height={1.3} color="#2d1c12" />
      </GableHouse>
      <group position={[0, b.h + 0.52, b.d / 2 + 0.06]}>
        <CanvasSign text="CAFÉ · POST" width={1.9} height={0.5} bg="#2a1810" color="#fff1d0" glow="#ffb347" emissiveBoost={1.2} />
      </group>
      {/* Leuchtendes Kaffeetassen-Schild */}
      <group position={[b.w / 2 + 0.35, 2.3, b.d / 2 - 0.4]}>
        <mesh position={[-0.2, 0, 0]}>
          <boxGeometry args={[0.4, 0.05, 0.05]} />
          <meshStandardMaterial color="#2b2b2b" />
        </mesh>
        <group position={[0.05, -0.35, 0]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.16, 0.34, 20]} />
            <meshStandardMaterial ref={cup} color="#fff3dc" emissive="#ffcf8a" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh position={[0.22, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.09, 0.03, 8, 16]} />
            <meshStandardMaterial color="#fff3dc" emissive="#ffcf8a" emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
          <Smoke position={[0, 0.2, 0]} count={4} />
        </group>
      </group>
      {/* Briefkasten */}
      <group position={[-b.w / 2 - 0.55, 0, b.d / 2 + 0.2]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.9, 8]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[0.42, 0.5, 0.34]} />
          <meshStandardMaterial color="#d6a21e" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.37, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.42, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#d6a21e" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.13, 0.175]}>
          <boxGeometry args={[0.24, 0.04, 0.02]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 1.5, 0]} scale={[1, 0.3, 1]}>
          <sphereGeometry args={[0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#f6fbff" />
        </mesh>
      </group>
      <WarmLight position={[0, 1.8, b.d / 2 + 1.4]} intensity={5} distance={6} />
    </Station>
  )
}

// ---------- 3. Kino & Vlog-Hütte ----------
export function Cinema() {
  const b = BUILDINGS.cinema
  const beam = useRef()
  useFrame(({ clock }) => {
    if (beam.current) beam.current.opacity = (0.12 + Math.sin(clock.elapsedTime * 9) * 0.015 + Math.sin(clock.elapsedTime * 2.3) * 0.02) * atmos.glow
  })
  return (
    <Station id="cinema">
      <GableHouse w={b.w} d={b.d} h={b.h} roof={b.roof} wall="#6b4429" roofColor="#2f2622">
        <EntranceDoor position={[0, 0.2, b.d / 2 + 0.02]} width={0.72} height={1.3} color="#3a1f12" />
        {/* Holzbretter-Optik */}
        {[0.5, 1.5, 2.5].map((y) => (
          <mesh key={y} position={[0, y, b.d / 2 + 0.005]}>
            <boxGeometry args={[b.w, 0.03, 0.02]} />
            <meshStandardMaterial color="#4a2d19" />
          </mesh>
        ))}
      </GableHouse>
      <group position={[0, b.h + 0.5, b.d / 2 + 0.08]}>
        <CanvasSign text="★ KINO ★" width={1.9} height={0.52} bg="#1d0f0a" color="#ffe9b8" glow="#ff5a3a" border="#e2b45a" bulbs emissiveBoost={1.25} />
      </group>
      {/* Projektor mit Lichtkegel */}
      <group position={[b.w / 2 + 0.45, 0, b.d / 2 - 0.2]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1, 6]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[0.36, 0.26, 0.42]} />
          <meshStandardMaterial color="#2c2c34" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.08, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.1, 16]} />
          <meshStandardMaterial color="#fff4d6" emissive="#ffe2a0" emissiveIntensity={3} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.95, 1.6]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
          <coneGeometry args={[0.85, 2.8, 24, 1, true]} />
          <meshBasicMaterial ref={beam} color="#ffe2a0" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
      <WarmLight position={[0, 1.8, b.d / 2 + 1.4]} intensity={5} distance={6} color="#ffa25a" />
    </Station>
  )
}

// ---------- 4. Abflug-Gate DE ✈ USA ----------
export function Airport() {
  const g = BUILDINGS.gate
  const lightsRef = useRef()
  const plane = useRef()
  const edgeLights = useMemo(() => {
    const arr = []
    for (let i = 0; i < 12; i++) {
      const x = -5.2 + i * (10.4 / 11)
      arr.push([x, 0.06, 0.6 - 1.05], [x, 0.06, 0.6 + 1.05])
    }
    return arr
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (lightsRef.current) {
      lightsRef.current.children.forEach((m, i) => {
        const k = Math.floor(i / 2)
        const chase = (Math.sin(t * 4 - k * 0.7) + 1) / 2
        m.material.emissiveIntensity = (0.8 + chase * 2.4) * atmos.glow
      })
    }
    if (plane.current) {
      const p = getTripProgress()
      const target = -4.3 + p * 7.3
      plane.current.position.x += (target - plane.current.position.x) * 0.05
      plane.current.position.y = 0.42 + Math.sin(t * 1.4) * 0.015
    }
  })

  return (
    <Station id="airport">
      {/* Startbahn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.6]}>
        <planeGeometry args={[11.2, 2.2]} />
        <meshStandardMaterial color="#3a4152" roughness={0.9} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-4.6 + i * 1.15, 0.03, 0.6]}>
          <planeGeometry args={[0.55, 0.09]} />
          <meshStandardMaterial color="#f2f2f2" />
        </mesh>
      ))}
      {/* Schneeränder */}
      {[-0.55, 1.75].map((z) => (
        <mesh key={z} position={[0, 0.04, z]} scale={[1, 0.25, 1]}>
          <boxGeometry args={[11.4, 0.4, 0.2]} />
          <meshStandardMaterial color="#f5faff" />
        </mesh>
      ))}
      <group ref={lightsRef}>
        {edgeLights.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color={i % 4 < 2 ? '#7bd3ff' : '#ffd27a'} emissive={i % 4 < 2 ? '#7bd3ff' : '#ffd27a'} emissiveIntensity={2} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* Flugzeug */}
      <group ref={plane} position={[-4.3, 0.42, 0.6]}>
        <Airplane />
      </group>
      {/* Gate-Häuschen */}
      <group position={g.offset}>
        <GableHouse w={g.w} d={g.d} h={g.h} roof={g.roof} wall="#d9dde6" roofColor="#2b4c7e">
          <EntranceDoor position={[0, 0.2, g.d / 2 + 0.02]} width={0.6} height={1.1} color="#2b4c7e" />
        </GableHouse>
        <group position={[0, g.h + 0.42, g.d / 2 + 0.06]}>
          <CanvasSign text="GATE 24" width={1.3} height={0.36} bg="#0f2448" color="#e6f1ff" glow="#7bd3ff" border="#7bd3ff" emissiveBoost={1.2} />
        </group>
        {/* Tower-Licht */}
        <TowerBeacon position={[0, g.h + g.roof + 0.3, 0]} />
      </group>
      {/* Wegweiser DE ↔ USA */}
      <group position={[-3.4, 0, -1.6]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.06, 0.07, 1.8, 8]} />
          <meshStandardMaterial color="#5a3a24" />
        </mesh>
        <group position={[0, 1.5, 0.06]}>
          <CanvasSign text="◀ DE   ✈   USA ▶" width={1.9} height={0.42} bg="#f4efe6" color="#14233f" glow="#ffffff" border="#c43a3a" font="Inter" emissiveBoost={0.95} />
        </group>
        <mesh position={[0, 1.83, 0]} scale={[1, 0.25, 1]}>
          <sphereGeometry args={[0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#f6fbff" />
        </mesh>
      </group>
      <WarmLight position={[g.offset[0], 1.8, g.offset[2] + 1.6]} intensity={4} distance={5} color="#cfe6ff" />
    </Station>
  )
}

function TowerBeacon({ position }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) ref.current.emissiveIntensity = Math.sin(clock.elapsedTime * 3) > 0.6 ? 4 : 0.3
  })
  return (
    <group position={position}>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.3, 6]} />
        <meshStandardMaterial color="#444" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial ref={ref} color="#ff4a4a" emissive="#ff3030" emissiveIntensity={2} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Airplane() {
  const white = <meshStandardMaterial color="#f4f6fb" roughness={0.4} metalness={0.2} />
  return (
    <group scale={0.9}>
      {/* Rumpf */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.26, 1.9, 6, 16]} />
        {white}
      </mesh>
      {/* Fensterband */}
      <mesh position={[0.1, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.265, 0.265, 1.3, 16, 1, true, -0.4, 0.8]} />
        <meshStandardMaterial color="#2b4c7e" emissive="#7bd3ff" emissiveIntensity={0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* Flügel */}
      <mesh position={[0.05, -0.05, 0]}>
        <boxGeometry args={[0.6, 0.05, 2.6]} />
        {white}
      </mesh>
      {/* Höhenleitwerk */}
      <mesh position={[-1.05, 0.1, 0]}>
        <boxGeometry args={[0.32, 0.04, 1.0]} />
        {white}
      </mesh>
      {/* Seitenleitwerk */}
      <mesh position={[-1.05, 0.45, 0]}>
        <boxGeometry args={[0.42, 0.6, 0.05]} />
        <meshStandardMaterial color="#c43a3a" />
      </mesh>
      {/* Triebwerke */}
      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0.2, -0.2, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.12, 0.42, 12]} />
          <meshStandardMaterial color="#9aa3b5" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      {/* Fahrwerk */}
      {[[0.7, 0], [-0.1, 0.35], [-0.1, -0.35]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.33, z]}>
          <cylinderGeometry args={[0.02, 0.02, 0.18, 6]} />
          <meshStandardMaterial color="#333" />
        </mesh>
      ))}
      {/* Positionslichter */}
      <mesh position={[0.05, -0.05, 1.32]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#3f3" emissive="#3f3" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <mesh position={[0.05, -0.05, -1.32]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#f33" emissive="#f33" emissiveIntensity={3} toneMapped={false} />
      </mesh>
    </group>
  )
}

export function Stations() {
  return (
    <>
      <Village />
      <PostOffice />
      <Cinema />
      <Airport />
    </>
  )
}
