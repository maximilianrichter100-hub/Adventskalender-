import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { VIEWS } from './layout'

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Kamera mit OrbitControls + geschmeidigen Flügen.
 * apiRef.current.flyTo({ pos, target }, dauerSek, onDone)
 */
export function CameraRig({ apiRef, autoRotate }) {
  const { camera, size } = useThree()
  const controls = useRef()
  const flight = useRef(null)
  const sizeRef = useRef(size)
  sizeRef.current = size

  useEffect(() => {
    camera.position.set(...VIEWS.intro.pos)
    controls.current?.target.set(...VIEWS.intro.target)
    controls.current?.update()
  }, [camera])

  useEffect(() => {
    apiRef.current = {
      flyTo(view, duration = 1.4, onDone, { fit = true } = {}) {
        const c = controls.current
        if (!c) return
        const fromPos = camera.position.clone()
        const fromTarget = c.target.clone()
        const toTarget = new THREE.Vector3(...view.target)
        const toPos = new THREE.Vector3(...view.pos)
        // Hochformat (Handy): Kamera weiter weg, damit die Station ganz ins Bild passt
        const aspect = sizeRef.current.width / Math.max(1, sizeRef.current.height)
        const k = fit && aspect < 1 ? THREE.MathUtils.clamp(0.78 / aspect, 1, 1.7) : 1
        if (k !== 1) toPos.sub(toTarget).multiplyScalar(k).add(toTarget)
        const dist = fromPos.distanceTo(toPos)
        flight.current = {
          fromPos,
          fromTarget,
          toPos,
          toTarget,
          start: performance.now(),
          dur: Math.max(0.05, duration) * 1000,
          arc: Math.min(3.5, dist * 0.12),
          onDone,
        }
        c.enabled = false
      },
      isFlying: () => !!flight.current,
    }
  }, [apiRef, camera])

  useFrame(() => {
    const f = flight.current
    const c = controls.current
    if (!f || !c) return
    const raw = Math.min(1, (performance.now() - f.start) / f.dur)
    const k = ease(raw)
    camera.position.lerpVectors(f.fromPos, f.toPos, k)
    camera.position.y += Math.sin(Math.PI * k) * f.arc
    c.target.lerpVectors(f.fromTarget, f.toTarget, k)
    camera.lookAt(c.target)
    if (raw >= 1) {
      flight.current = null
      c.enabled = true
      c.update()
      f.onDone?.()
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={1.6}
      maxDistance={34}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2 - 0.1}
      rotateSpeed={0.6}
      zoomSpeed={0.8}
      autoRotate={autoRotate}
      autoRotateSpeed={0.35}
    />
  )
}
