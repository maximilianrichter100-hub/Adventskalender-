import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { atmos } from './atmos'

// ---------- Gestochen scharfe Canvas-Schilder ----------
export function CanvasSign({
  text,
  width = 3,
  height = 0.8,
  color = '#ffe6a8',
  glow = '#ffb347',
  bg = '#3b2416',
  border = '#c99a5b',
  font = 'Fraunces',
  weight = 700,
  bulbs = false,
  emissiveBoost = 1,
}) {
  const res = 1024
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = res
    canvas.height = Math.round((res * height) / width)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    tex.userData.canvas = canvas
    return tex
  }, [width, height])

  useEffect(() => {
    let alive = true
    const draw = () => {
      if (!alive) return
      const c = texture.userData.canvas
      const ctx = c.getContext('2d')
      const W = c.width
      const H = c.height
      ctx.clearRect(0, 0, W, H)
      const r = H * 0.18
      ctx.fillStyle = bg
      roundRect(ctx, 6, 6, W - 12, H - 12, r)
      ctx.fill()
      ctx.lineWidth = H * 0.06
      ctx.strokeStyle = border
      roundRect(ctx, ctx.lineWidth, ctx.lineWidth, W - ctx.lineWidth * 2, H - ctx.lineWidth * 2, r * 0.8)
      ctx.stroke()
      if (bulbs) {
        const n = Math.max(8, Math.round(W / 70))
        for (let i = 0; i < n; i++) {
          const x = (W / n) * (i + 0.5)
          ;[H * 0.11, H * 0.89].forEach((y) => {
            const g = ctx.createRadialGradient(x, y, 0, x, y, H * 0.07)
            g.addColorStop(0, '#fff6d8')
            g.addColorStop(1, 'rgba(255,190,90,0)')
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(x, y, H * 0.07, 0, Math.PI * 2)
            ctx.fill()
          })
        }
      }
      let size = H * 0.52
      ctx.font = `${weight} ${size}px "${font}", Georgia, serif`
      while (ctx.measureText(text).width > W * 0.84 && size > 10) {
        size *= 0.94
        ctx.font = `${weight} ${size}px "${font}", Georgia, serif`
      }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = glow
      ctx.shadowBlur = H * 0.18
      ctx.fillStyle = color
      ctx.fillText(text, W / 2, H / 2 + H * 0.03)
      ctx.shadowBlur = H * 0.06
      ctx.fillText(text, W / 2, H / 2 + H * 0.03)
      texture.needsUpdate = true
    }
    draw()
    if (document.fonts?.load) {
      document.fonts.load(`${weight} 64px "${font}"`).then(draw).catch(() => {})
      document.fonts.ready?.then(draw)
    }
    return () => {
      alive = false
    }
  }, [texture, text, color, glow, bg, border, font, weight, bulbs])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} color={new THREE.Color(emissiveBoost, emissiveBoost, emissiveBoost)} />
    </mesh>
  )
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// ---------- Weicher Punkt-Sprite für Partikel ----------
let _dot = null
export function getDotTexture() {
  if (_dot) return _dot
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.8)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  _dot = new THREE.CanvasTexture(c)
  return _dot
}

// ---------- Satteldach-Haus ----------
export function GableHouse({ w, d, h, roof, wall = '#8a5a3c', roofColor = '#7a2e2e', trim = '#f4efe6', children }) {
  const roofGeo = useMemo(() => {
    const o = 0.3 // Überstand
    const shape = new THREE.Shape()
    shape.moveTo(-w / 2 - o, 0)
    shape.lineTo(0, roof + 0.05)
    shape.lineTo(w / 2 + o, 0)
    shape.lineTo(w / 2 + o - 0.25, 0)
    shape.lineTo(0, roof - 0.28)
    shape.lineTo(-w / 2 - o + 0.25, 0)
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, { depth: d + 0.5, bevelEnabled: false })
    g.translate(0, 0, -(d + 0.5) / 2)
    return g
  }, [w, d, roof])

  const snowGeo = useMemo(() => {
    const o = 0.34
    const shape = new THREE.Shape()
    shape.moveTo(-w / 2 - o, -0.02)
    shape.lineTo(0, roof + 0.2)
    shape.lineTo(w / 2 + o, -0.02)
    shape.lineTo(w / 2 + o - 0.12, -0.02)
    shape.lineTo(0, roof + 0.04)
    shape.lineTo(-w / 2 - o + 0.12, -0.02)
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, { depth: d + 0.56, bevelEnabled: false })
    g.translate(0, 0.06, -(d + 0.56) / 2)
    return g
  }, [w, d, roof])

  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-w / 2, 0)
    shape.lineTo(0, roof)
    shape.lineTo(w / 2, 0)
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false })
    g.translate(0, 0, -d / 2)
    return g
  }, [w, d, roof])

  return (
    <group>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wall} roughness={0.9} flatShading />
      </mesh>
      <mesh geometry={gableGeo} position={[0, h, 0]}>
        <meshStandardMaterial color={wall} roughness={0.9} flatShading />
      </mesh>
      <mesh geometry={roofGeo} position={[0, h, 0]}>
        <meshStandardMaterial color={roofColor} roughness={0.8} flatShading />
      </mesh>
      <mesh geometry={snowGeo} position={[0, h, 0]}>
        <meshStandardMaterial color="#f6fbff" roughness={0.6} flatShading />
      </mesh>
      {/* Sockel */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[w + 0.14, 0.2, d + 0.14]} />
        <meshStandardMaterial color={trim} roughness={0.9} />
      </mesh>
      {children}
    </group>
  )
}

// ---------- Eingangstür (Deko) ----------
export function EntranceDoor({ position, color = '#4a2a16', width = 0.8, height = 1.4 }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width + 0.12, height + 0.08, 0.06]} />
        <meshStandardMaterial color="#e9dcc6" />
      </mesh>
      <mesh position={[0, height / 2, 0.03]}>
        <boxGeometry args={[width, height, 0.04]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[width * 0.32, height * 0.5, 0.07]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#ffd27a" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Kranz */}
      <mesh position={[0, height * 0.78, 0.08]}>
        <torusGeometry args={[0.16, 0.05, 8, 20]} />
        <meshStandardMaterial color="#2f6b3a" roughness={0.7} />
      </mesh>
      <mesh position={[0, height * 0.66, 0.1]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#d33" emissive="#d33" emissiveIntensity={0.4} />
      </mesh>
    </group>
  )
}

// ---------- Lichterkette ----------
export function StringLights({ points, count = 24, colors = ['#ffcf6b', '#ff6b6b', '#7bd3ff', '#9cff9c'], size = 0.07 }) {
  const ref = useRef()
  const { positions, cols } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0)
    const pts = curve.getSpacedPoints(count - 1)
    return { positions: pts, cols: pts.map((_, i) => new THREE.Color(colors[i % colors.length])) }
  }, [points, count, colors])

  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      m.material.emissiveIntensity = (1.4 + Math.sin(t * 2 + i * 0.9) * 0.8) * atmos.glow
    })
  })

  return (
    <group ref={ref}>
      {positions.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[size, 8, 8]} />
          <meshStandardMaterial color={cols[i]} emissive={cols[i]} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

// ---------- Schornstein-Rauch ----------
export function Smoke({ position, count = 9 }) {
  const ref = useRef()
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({ phase: i / count, drift: (Math.random() - 0.5) * 0.6 })), [count])
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime * 0.18
    ref.current.children.forEach((m, i) => {
      const s = seeds[i]
      const life = (t + s.phase) % 1
      m.position.set(Math.sin(life * 3 + i) * 0.15 + s.drift * life, life * 2.8, -life * 0.6)
      const sc = 0.12 + life * 0.45
      m.scale.setScalar(sc)
      m.material.opacity = Math.sin(life * Math.PI) * 0.45
    })
  })
  return (
    <group ref={ref} position={position}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#dfe6f2" transparent opacity={0.3} depthWrite={false} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  )
}

// ---------- Geschenkbox ----------
export function GiftBox({ size = 0.6, color = '#c0392b', ribbon = '#ffd27a', materialRef }) {
  return (
    <group>
      <mesh position={[0, size / 2, 0]}>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial ref={materialRef} color={color} emissive={color} emissiveIntensity={0.2} roughness={0.6} />
      </mesh>
      <mesh position={[0, size / 2, 0]}>
        <boxGeometry args={[size * 1.02, size * 1.02, size * 0.16]} />
        <meshStandardMaterial color={ribbon} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, size / 2, 0]}>
        <boxGeometry args={[size * 0.16, size * 1.02, size * 1.02]} />
        <meshStandardMaterial color={ribbon} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[-size * 0.12, size + size * 0.08, 0]} rotation={[0, 0, 0.6]}>
        <torusGeometry args={[size * 0.12, size * 0.04, 8, 16]} />
        <meshStandardMaterial color={ribbon} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[size * 0.12, size + size * 0.08, 0]} rotation={[0, 0, -0.6]}>
        <torusGeometry args={[size * 0.12, size * 0.04, 8, 16]} />
        <meshStandardMaterial color={ribbon} metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Schneehaube */}
      <mesh position={[0, size + 0.01, 0]} scale={[1, 0.25, 1]}>
        <sphereGeometry args={[size * 0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f6fbff" roughness={0.7} />
      </mesh>
    </group>
  )
}

// ---------- Warmes Licht ----------
export function WarmLight({ position, intensity = 6, distance = 7, color = '#ffb66b' }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) ref.current.intensity = intensity * atmos.glow * (0.93 + Math.sin(clock.elapsedTime * 3.1) * 0.04 + Math.sin(clock.elapsedTime * 7.3) * 0.03)
  })
  return <pointLight ref={ref} position={position} intensity={intensity} distance={distance} color={color} decay={1.6} />
}
