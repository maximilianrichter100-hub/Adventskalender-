import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { atmos, setAtmosInstant, stepAtmos } from './atmos'
import { getDotTexture } from './parts'
import { ISLAND_RADIUS, STATIONS } from './layout'

// Deterministischer Zufall, damit die Welt immer gleich aussieht
function rng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

// ---------- Theme-Steuerung ----------
export function ThemeController({ theme, lights }) {
  const { scene } = useThree()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      setAtmosInstant(theme)
      first.current = false
    }
  }, [theme])
  useFrame((_, dt) => {
    stepAtmos(theme, Math.min(dt, 0.1))
    if (scene.fog) scene.fog.color.copy(atmos.fog)
    const { hemi, moon, ambient } = lights.current
    if (hemi) {
      hemi.color.copy(atmos.hemiSky)
      hemi.groundColor.copy(atmos.hemiGround)
      hemi.intensity = atmos.hemi
    }
    if (moon) {
      moon.color.copy(atmos.moon)
      moon.intensity = atmos.moonI
    }
    if (ambient) ambient.intensity = atmos.ambient
  })
  return null
}

// ---------- Himmelskuppel mit Verlauf ----------
export function SkyDome() {
  const mat = useRef()
  const uniforms = useMemo(
    () => ({ top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } }),
    [],
  )
  useFrame(() => {
    uniforms.top.value.copy(atmos.skyTop)
    uniforms.bottom.value.copy(atmos.skyBottom)
  })
  return (
    <mesh scale={90}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        ref={mat}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 top; uniform vec3 bottom; varying vec3 vP;
          void main(){ float h = smoothstep(-0.15, 0.7, vP.y); gl_FragColor = vec4(mix(bottom, top, h), 1.0); }`}
      />
    </mesh>
  )
}

export function StarField() {
  const ref = useRef()
  useFrame(() => {
    if (!ref.current) return
    ref.current.visible = atmos.stars > 0.02
    const m = ref.current.material
    if (m) {
      m.transparent = true
      m.opacity = atmos.stars
    }
  })
  return <Stars ref={ref} radius={70} depth={15} count={2200} factor={3.2} saturation={0.2} fade speed={0.6} />
}

export function Moon() {
  return (
    <group position={[-26, 30, -48]}>
      <mesh>
        <sphereGeometry args={[3, 32, 32]} />
        <meshBasicMaterial color="#f4f1e6" toneMapped={false} fog={false} />
      </mesh>
      <mesh scale={1.9}>
        <sphereGeometry args={[3, 24, 24]} />
        <meshBasicMaterial color="#cfe0ff" transparent opacity={0.08} depthWrite={false} fog={false} />
      </mesh>
    </group>
  )
}

// ---------- Insel ----------
export function Island() {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(ISLAND_RADIUS, ISLAND_RADIUS - 1.8, 2.4, 64, 3)
    const r = rng(7)
    const pos = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const ang = Math.atan2(v.z, v.x)
      const wob = 1 + Math.sin(ang * 5) * 0.035 + Math.sin(ang * 11 + 1.3) * 0.02 + (r() - 0.5) * 0.02
      if (v.y < 1.19) {
        v.x *= wob
        v.z *= wob
        v.y += (r() - 0.5) * 0.25
      } else {
        const rad = Math.hypot(v.x, v.z)
        if (rad > ISLAND_RADIUS - 0.5) {
          v.x *= wob
          v.z *= wob
        }
      }
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g
  }, [])

  const bumps = useMemo(() => {
    const r = rng(42)
    const arr = []
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2
      const d = 4 + r() * (ISLAND_RADIUS - 5.5)
      const x = Math.cos(a) * d
      const z = Math.sin(a) * d
      if (isBlocked(x, z, 1.2)) continue
      arr.push({ p: [x, -0.05, z], s: [0.6 + r() * 1.4, 0.25 + r() * 0.35, 0.6 + r() * 1.4] })
    }
    return arr
  }, [])

  const iceMat = useRef()
  useFrame(() => {
    if (iceMat.current) iceMat.current.color.copy(atmos.ice)
  })

  return (
    <group>
      <mesh geometry={geo} position={[0, -1.2, 0]}>
        <meshStandardMaterial color="#eef5ff" roughness={0.85} flatShading />
      </mesh>
      {/* Eisiger Rand / Klippen */}
      <mesh position={[0, -2.5, 0]}>
        <cylinderGeometry args={[ISLAND_RADIUS - 1.7, ISLAND_RADIUS - 4, 1.6, 32]} />
        <meshStandardMaterial color="#9fc3e8" roughness={0.4} metalness={0.1} flatShading />
      </mesh>
      {bumps.map((b, i) => (
        <mesh key={i} position={b.p} scale={b.s}>
          <sphereGeometry args={[1, 10, 6]} />
          <meshStandardMaterial color="#f4f9ff" roughness={0.9} flatShading />
        </mesh>
      ))}
      {/* Eismeer */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]}>
        <circleGeometry args={[80, 64]} />
        <meshStandardMaterial ref={iceMat} color="#2a4a7a" roughness={0.25} metalness={0.55} />
      </mesh>
      <IceFloes />
      <Paths />
    </group>
  )
}

function IceFloes() {
  const floes = useMemo(() => {
    const r = rng(99)
    return Array.from({ length: 16 }, () => {
      const a = r() * Math.PI * 2
      const d = ISLAND_RADIUS + 2 + r() * 14
      return { p: [Math.cos(a) * d, -1.62, Math.sin(a) * d], s: 0.6 + r() * 1.8, rot: r() * 6 }
    })
  }, [])
  return floes.map((f, i) => (
    <mesh key={i} position={f.p} rotation={[0, f.rot, 0]} scale={[f.s, 0.15, f.s * 0.7]}>
      <cylinderGeometry args={[1, 1.1, 1, 7]} />
      <meshStandardMaterial color="#e8f3ff" roughness={0.5} flatShading />
    </mesh>
  ))
}

// Pfade zwischen den Stationen (leicht vertiefter, bläulicher Schnee)
function Paths() {
  const segs = [
    [[0, -0.6], [-6.2, 2.6]],
    [[0, -0.6], [6.2, 2.6]],
    [[0, -0.6], [0, 6.4]],
  ]
  return segs.map(([a, b], i) => {
    const dx = b[0] - a[0]
    const dz = b[1] - a[1]
    const len = Math.hypot(dx, dz)
    return (
      <mesh key={i} position={[(a[0] + b[0]) / 2, 0.012, (a[1] + b[1]) / 2]} rotation={[-Math.PI / 2, 0, -Math.atan2(dz, dx)]}>
        <planeGeometry args={[len, 0.9]} />
        <meshStandardMaterial color="#d3e2f5" roughness={1} />
      </mesh>
    )
  })
}

// Bereiche, in denen keine Bäume stehen sollen
export function isBlocked(x, z, pad = 0) {
  const near = (p, r) => Math.hypot(x - p[0], z - p[2]) < r + pad
  if (near(STATIONS.village.pos, 4.6)) return true
  if (near(STATIONS.postoffice.pos, 3.4)) return true
  if (near(STATIONS.cinema.pos, 3.4)) return true
  if (Math.abs(x) < 8 && z > 5.4) return true
  // Pfade
  if (Math.abs(x) < 1.2 && z > -1 && z < 6.5) return true
  if (Math.abs(z - (-0.6 + (Math.abs(x) / 6.2) * 3.2)) < 1.1 && Math.abs(x) < 6.5) return true
  return false
}

// ---------- Verschneite Tannen (instanziert) ----------
export function Trees() {
  const data = useMemo(() => {
    const r = rng(1234)
    const list = []
    let tries = 0
    while (list.length < 52 && tries < 2000) {
      tries++
      const a = r() * Math.PI * 2
      const d = 2.5 + Math.sqrt(r()) * (ISLAND_RADIUS - 3.4)
      const x = Math.cos(a) * d
      const z = Math.sin(a) * d
      if (isBlocked(x, z, 0.6)) continue
      if (list.some((t) => Math.hypot(t.x - x, t.z - z) < 1.3)) continue
      list.push({ x, z, s: 0.7 + r() * 0.75, rot: r() * Math.PI })
    }
    return list
  }, [])

  const refs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef(), useRef()]
  const levels = [
    { y: 1.0, r: 1.0, h: 1.4 },
    { y: 1.75, r: 0.78, h: 1.2 },
    { y: 2.4, r: 0.55, h: 1.0 },
  ]

  useEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3()
    const p = new THREE.Vector3()
    data.forEach((t, i) => {
      q.setFromEuler(new THREE.Euler(0, t.rot, 0))
      // Stamm
      p.set(t.x, 0.3 * t.s, t.z)
      s.set(t.s, t.s, t.s)
      m.compose(p, q, s)
      refs[0].current.setMatrixAt(i, m)
      levels.forEach((l, li) => {
        p.set(t.x, l.y * t.s, t.z)
        m.compose(p, q, s)
        refs[1 + li].current.setMatrixAt(i, m)
        p.set(t.x, (l.y + l.h * 0.18) * t.s, t.z)
        m.compose(p, q, s)
        refs[4 + li].current.setMatrixAt(i, m)
      })
    })
    refs.forEach((r) => {
      r.current.instanceMatrix.needsUpdate = true
      r.current.computeBoundingSphere()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const n = data.length
  return (
    <group>
      <instancedMesh ref={refs[0]} args={[null, null, n]}>
        <cylinderGeometry args={[0.12, 0.16, 0.6, 6]} />
        <meshStandardMaterial color="#5a3a24" roughness={1} />
      </instancedMesh>
      {levels.map((l, i) => (
        <instancedMesh key={'c' + i} ref={refs[1 + i]} args={[null, null, n]}>
          <coneGeometry args={[l.r, l.h, 7]} />
          <meshStandardMaterial color={['#1f5a40', '#24654a', '#2a7052'][i]} roughness={0.9} flatShading />
        </instancedMesh>
      ))}
      {levels.map((l, i) => (
        <instancedMesh key={'s' + i} ref={refs[4 + i]} args={[null, null, n]}>
          <coneGeometry args={[l.r * 0.82, l.h * 0.62, 7]} />
          <meshStandardMaterial color="#f5faff" roughness={0.7} flatShading />
        </instancedMesh>
      ))}
    </group>
  )
}

// ---------- Fallender Schnee & goldener Funkenstaub ----------
function useParticleGeometry(count, seed) {
  return useMemo(() => {
    const r = rng(seed)
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 36
      pos[i * 3 + 1] = r() * 18
      pos[i * 3 + 2] = (r() - 0.5) * 36
      spd[i] = 0.4 + r() * 0.8
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return { g, spd }
  }, [count, seed])
}

export function Snowfall({ count = 1400 }) {
  const { g, spd } = useParticleGeometry(count, 3)
  const mat = useRef()
  const pts = useRef()
  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05)
    const a = g.attributes.position.array
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      a[i * 3 + 1] -= spd[i] * d * 0.9
      a[i * 3] += Math.sin(t * 0.6 + i) * d * 0.15
      if (a[i * 3 + 1] < -0.5) a[i * 3 + 1] = 18
    }
    g.attributes.position.needsUpdate = true
    if (mat.current) mat.current.opacity = 0.9 * atmos.snow
    if (pts.current) pts.current.visible = atmos.snow > 0.02
  })
  return (
    <points ref={pts} geometry={g} frustumCulled={false}>
      <pointsMaterial ref={mat} map={getDotTexture()} size={0.14} sizeAttenuation transparent depthWrite={false} color="#ffffff" />
    </points>
  )
}

export function GoldDust({ count = 700 }) {
  const { g, spd } = useParticleGeometry(count, 11)
  const mat = useRef()
  const pts = useRef()
  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05)
    const a = g.attributes.position.array
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      a[i * 3 + 1] -= spd[i] * d * 0.35
      a[i * 3] += Math.sin(t * 0.8 + i * 1.7) * d * 0.25
      a[i * 3 + 2] += Math.cos(t * 0.7 + i) * d * 0.2
      if (a[i * 3 + 1] < -0.5) a[i * 3 + 1] = 18
    }
    g.attributes.position.needsUpdate = true
    if (mat.current) {
      mat.current.opacity = atmos.gold * (0.75 + Math.sin(t * 4) * 0.2)
      mat.current.size = 0.16 + Math.sin(t * 2.3) * 0.03
    }
    if (pts.current) pts.current.visible = atmos.gold > 0.02
  })
  return (
    <points ref={pts} geometry={g} frustumCulled={false}>
      <pointsMaterial
        ref={mat}
        map={getDotTexture()}
        size={0.16}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#ffcf6b"
        toneMapped={false}
      />
    </points>
  )
}

// ---------- Polarlichter ----------
export function Aurora() {
  const group = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uOpacity: { value: 0 } }), [])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uOpacity.value = atmos.aurora
    if (group.current) group.current.visible = atmos.aurora > 0.01
  })
  const ribbons = [
    { pos: [-6, 16, -40], rot: [0.15, 0.25, 0], scale: [1, 1, 1], off: 0 },
    { pos: [10, 18, -42], rot: [0.1, -0.3, 0], scale: [0.9, 1.2, 1], off: 2.1 },
    { pos: [-22, 15, -26], rot: [0.12, 1.0, 0], scale: [0.8, 1, 1], off: 4.2 },
    { pos: [24, 15, -24], rot: [0.12, -1.05, 0], scale: [0.8, 0.9, 1], off: 5.3 },
  ]
  return (
    <group ref={group}>
      {ribbons.map((r, i) => (
        <mesh key={i} position={r.pos} rotation={r.rot} scale={r.scale}>
          <planeGeometry args={[46, 14, 96, 1]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            fog={false}
            uniforms={{ ...uniforms, uOff: { value: r.off } }}
            vertexShader={`
              uniform float uTime; uniform float uOff; varying vec2 vUv;
              void main(){
                vUv = uv;
                vec3 p = position;
                p.z += sin(p.x * 0.18 + uTime * 0.35 + uOff) * 3.0 + sin(p.x * 0.07 + uTime * 0.2) * 4.0;
                p.y += sin(p.x * 0.12 + uTime * 0.25 + uOff) * 1.2;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
              }`}
            fragmentShader={`
              uniform float uTime; uniform float uOpacity; uniform float uOff; varying vec2 vUv;
              void main(){
                float bands = 0.55 + 0.45 * sin(vUv.x * 38.0 + uTime * 0.8 + uOff) * sin(vUv.x * 11.0 - uTime * 0.5);
                float v = smoothstep(0.0, 0.25, vUv.y) * pow(1.0 - vUv.y, 1.6);
                float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
                vec3 green = vec3(0.25, 1.0, 0.65);
                vec3 violet = vec3(0.65, 0.35, 1.0);
                vec3 col = mix(green, violet, smoothstep(0.25, 0.95, vUv.y) + 0.25 * sin(vUv.x * 6.0 + uTime * 0.3));
                gl_FragColor = vec4(col, v * edge * bands * uOpacity * 0.85);
              }`}
          />
        </mesh>
      ))}
    </group>
  )
}
