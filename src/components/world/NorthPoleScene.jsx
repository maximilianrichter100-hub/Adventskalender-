import { useRef } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { CameraRig } from './CameraRig'
import { Aurora, GoldDust, Island, Moon, SkyDome, Snowfall, StarField, ThemeController, Trees } from './environment'
import { Stations } from './stations'
import { Doors, Highlight } from './Doors'

function Lights({ lightsRef }) {
  return (
    <>
      <ambientLight ref={(r) => (lightsRef.current.ambient = r)} intensity={0.22} />
      <hemisphereLight ref={(r) => (lightsRef.current.hemi = r)} args={['#9fb8ff', '#1b2547', 0.6]} />
      <directionalLight ref={(r) => (lightsRef.current.moon = r)} position={[-12, 18, -8]} intensity={1.2} color="#d6e4ff" />
      <directionalLight position={[8, 6, 14]} intensity={0.25} color="#ffd9b0" />
    </>
  )
}

export default function NorthPoleScene({ active, theme, apiRef, autoRotate, getDoorState, onDoorClick, wobbleSignal, highlight }) {
  const lightsRef = useRef({})
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 50, near: 0.1, far: 220, position: [0, 15, 31] }}
      frameloop={active ? 'always' : 'never'}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      style={{ touchAction: 'none' }}
    >
      <fog attach="fog" args={['#14234a', 30, 85]} />
      <ThemeController theme={theme} lights={lightsRef} />
      <Lights lightsRef={lightsRef} />
      <SkyDome />
      <StarField />
      <Moon />
      <Aurora />
      <Island />
      <Trees />
      <Stations />
      <Doors getState={getDoorState} onDoorClick={onDoorClick} wobbleSignal={wobbleSignal} />
      <Highlight highlight={highlight} />
      <Snowfall />
      <GoldDust />
      <CameraRig apiRef={apiRef} autoRotate={autoRotate} />
    </Canvas>
  )
}
