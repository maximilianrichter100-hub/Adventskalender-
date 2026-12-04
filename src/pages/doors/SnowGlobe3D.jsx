import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Echte 3D-Schneekugel: drehen per Finger, Schnee in der Kugel, wir beide + Baum */
const R = 1.6 // Kugelradius
const GROUND = -0.62
const SNOW = 420

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o })

function person({ girl }) {
  const g = new THREE.Group()
  const skin = mat('#f2c9a8', { roughness: 0.5 })
  const sweater = mat(girl ? '#2b2b33' : '#7d5f86')
  const stripe = mat(girl ? '#5a5a66' : '#3a3440')
  const jeans = mat(girl ? '#232b45' : '#8fb0d6')
  const shoe = mat(girl ? '#f4f4f4' : '#555c66')
  // Beine
  for (const x of [-0.07, 0.07]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.42, 14), jeans)
    leg.position.set(x, 0.21, 0)
    g.add(leg)
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.17), shoe)
    s.position.set(x, 0.03, 0.03)
    g.add(s)
  }
  // Pulli + Streifen
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.4, 20), sweater)
  body.position.y = 0.62
  g.add(body)
  for (const y of [0.55, 0.68]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.168, 0.05, 20), stripe)
    r.position.y = y
    g.add(r)
  }
  // Arme
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.36, 12), sweater)
    arm.position.set(sx * 0.2, 0.62, 0)
    arm.rotation.z = sx * 0.18
    g.add(arm)
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), skin)
    hand.position.set(sx * 0.235, 0.43, 0)
    g.add(hand)
  }
  // Kopf
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), skin)
  head.position.y = 0.98
  g.add(head)
  const eye = mat('#2a1a12', { roughness: 0.2 })
  for (const x of [-0.055, 0.055]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), eye)
    e.position.set(x, 1.0, 0.145)
    g.add(e)
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 16, Math.PI), mat('#b8545a'))
  smile.position.set(0, 0.94, 0.15)
  smile.rotation.z = Math.PI
  g.add(smile)
  for (const x of [-0.09, 0.09]) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), mat('#f0a0a0', { transparent: true, opacity: 0.6 }))
    c.position.set(x, 0.955, 0.135)
    g.add(c)
  }
  if (girl) {
    const hair = mat('#d9b46a', { roughness: 0.45 })
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.172, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), hair)
    cap.position.y = 0.99
    cap.rotation.x = -0.45
    g.add(cap)
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.42, 20, 1, true, Math.PI * 0.35, Math.PI * 1.3), hair)
    back.material = hair.clone()
    back.material.side = THREE.DoubleSide
    back.position.set(0, 0.8, -0.01)
    g.add(back)
  } else {
    const curl = mat('#2b2422', { roughness: 0.8 })
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * Math.PI * 2
      const t = Math.random() * 1.1
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), curl)
      c.position.set(Math.sin(t) * Math.cos(a) * 0.15, 0.99 + Math.cos(t) * 0.15, Math.sin(t) * Math.sin(a) * 0.15 - 0.02)
      if (c.position.z > 0.08 && c.position.y < 1.08) continue
      g.add(c)
    }
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.01), curl)
    beard.position.set(0, 0.965, 0.157)
    g.add(beard)
  }
  g.traverse((o) => o.isMesh && (o.castShadow = true))
  return g
}

function tree(lights) {
  const g = new THREE.Group()
  const green = mat('#2f7d4a', { roughness: 0.8 })
  ;[[0.62, 0.55, 0.35], [0.5, 0.5, 0.7], [0.36, 0.45, 1.02]].forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), green)
    c.position.y = y
    c.castShadow = true
    g.add(c)
  })
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.2, 10), mat('#6b4428'))
  trunk.position.y = 0.05
  g.add(trunk)
  const colors = ['#e94b5b', '#f5c242', '#5b8ee9', '#c46ad8', '#4fc08d']
  for (let i = 0; i < 26; i++) {
    const y = 0.2 + Math.random() * 0.95
    const rr = (1.22 - y) * 0.52 + 0.02
    const a = Math.random() * Math.PI * 2
    const isLight = i % 2 === 0
    const m = new THREE.MeshStandardMaterial({ color: isLight ? '#ffd27a' : colors[i % 5], emissive: isLight ? '#ffb347' : '#000', emissiveIntensity: isLight ? 1.6 : 0, roughness: 0.3, metalness: 0.2 })
    const b = new THREE.Mesh(new THREE.SphereGeometry(isLight ? 0.025 : 0.045, 10, 10), m)
    b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr)
    if (isLight) lights.push(m)
    g.add(b)
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshStandardMaterial({ color: '#fff4c2', emissive: '#ffe08a', emissiveIntensity: 1.2 }))
  star.position.y = 1.3
  g.add(star)
  return g
}

function gifts() {
  const g = new THREE.Group()
  const list = [[-0.75, -0.25, '#9b6ad8'], [-0.55, 0.15, '#6ab0e9'], [0.62, -0.2, '#e94b5b'], [0.8, 0.12, '#4fc08d'], [0.45, 0.3, '#f5c242']]
  for (const [x, z, c] of list) {
    const s = 0.14 + Math.random() * 0.06
    const box = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(c))
    box.position.set(x, s / 2, z)
    box.rotation.y = Math.random()
    const rib = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, s * 0.2), mat('#fff3c4'))
    box.add(rib)
    box.castShadow = true
    g.add(box)
  }
  // Schlitten
  const wood = mat('#8a5a34')
  const sled = new THREE.Group()
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.16), wood)
  seat.position.y = 0.09
  sled.add(seat)
  for (const z of [-0.07, 0.07]) {
    const run = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), wood)
    run.position.set(0.17, 0.05, z)
    run.rotation.z = -Math.PI / 2
    sled.add(run)
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.012), wood)
    bar.position.set(0, 0.01, z)
    sled.add(bar)
  }
  sled.position.set(-0.85, 0, 0.45)
  sled.rotation.y = 0.5
  g.add(sled)
  return g
}

export default function SnowGlobe3D({ light, shakeN, goldN, onTap }) {
  const host = useRef(null)
  const api = useRef({})

  useEffect(() => {
    const el = host.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(34, el.clientWidth / el.clientHeight, 0.1, 50)
    camera.position.set(0, 0.6, 7)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 4.6
    controls.maxDistance = 9
    controls.minPolarAngle = 0.7
    controls.maxPolarAngle = 1.85
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.8
    controls.target.set(0, -0.15, 0)

    scene.add(new THREE.HemisphereLight('#fff4e6', '#3a4060', 0.9))
    const sun = new THREE.DirectionalLight('#ffffff', 1.2)
    sun.position.set(2, 5, 3)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.bias = -0.002
    sun.shadow.normalBias = 0.03
    scene.add(sun)
    const warm = new THREE.PointLight('#ffb35c', 3, 4)
    warm.position.set(0, 0.4, 0.4)
    scene.add(warm)

    const globe = new THREE.Group()
    scene.add(globe)

    // Holzsockel
    const wood = mat('#7a4a2b', { roughness: 0.55 })
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.42, 0.62, 48), wood)
    base.position.y = -1.55
    globe.add(base)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.06, 12, 48), mat('#a86e44'))
    rim.rotation.x = Math.PI / 2
    rim.position.y = -1.25
    globe.add(rim)
    // Namensschild
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 96
    const cx = cv.getContext('2d')
    cx.fillStyle = '#f6e2c8'
    cx.font = 'bold 54px Georgia, serif'
    cx.textAlign = 'center'
    cx.fillText('Angelina & Maxi', 256, 66)
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }))
    plate.position.set(0, -1.55, 1.31)
    plate.rotation.x = -0.15
    globe.add(plate)

    // Schneeboden in der Kugel
    const capT = Math.acos(GROUND / R)
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(R - 0.02, 48, 24, 0, Math.PI * 2, capT, Math.PI - capT), mat('#f4f7ff', { side: THREE.BackSide }))
    globe.add(bowl)
    const ground = new THREE.Mesh(new THREE.CircleGeometry(Math.sqrt(R * R - GROUND * GROUND) - 0.02, 48), mat('#ffffff', { roughness: 0.9 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = GROUND
    ground.receiveShadow = true
    globe.add(ground)

    // Szene: Baum, wir beide, Geschenke
    const lights = []
    const scenery = new THREE.Group()
    scenery.position.y = GROUND
    const t = tree(lights)
    t.position.set(0, 0, -0.45)
    scenery.add(t)
    const her = person({ girl: true })
    her.position.set(-0.24, 0, 0.3)
    her.rotation.y = 0.12
    const him = person({ girl: false })
    him.position.set(0.24, 0, 0.3)
    him.rotation.y = -0.12
    him.scale.setScalar(1.06)
    scenery.add(her, him, gifts())
    // kleine Schneetannen
    for (const [x, z] of [[-0.95, -0.4], [1.0, -0.35], [-0.7, -0.85], [0.75, -0.85]]) {
      const st = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 14), mat('#e9f2ec'))
      st.position.set(x, 0.25, z)
      scenery.add(st)
    }
    globe.add(scenery)

    // Glas
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(R, 64, 48),
      new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6, depthWrite: false }),
    )
    glass.renderOrder = 10
    globe.add(glass)

    // Schnee
    const pos = new Float32Array(SNOW * 3)
    const vel = new Float32Array(SNOW * 3)
    const rnd = (i) => {
      let x, y, z
      do {
        x = (Math.random() * 2 - 1) * R
        y = GROUND + Math.random() * (R - GROUND)
        z = (Math.random() * 2 - 1) * R
      } while (x * x + y * y + z * z > (R - 0.08) ** 2)
      pos.set([x, y, z], i * 3)
    }
    for (let i = 0; i < SNOW; i++) rnd(i)
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const dot = document.createElement('canvas')
    dot.width = dot.height = 32
    const dc = dot.getContext('2d')
    const gr = dc.createRadialGradient(16, 16, 0, 16, 16, 16)
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    dc.fillStyle = gr
    dc.fillRect(0, 0, 32, 32)
    const snowMat = new THREE.PointsMaterial({ size: 0.06, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, color: '#ffffff' })
    const snow = new THREE.Points(sg, snowMat)
    globe.add(snow)

    let wobble = 0
    let gold = 0
    api.current.shake = (p = 1) => {
      wobble = 1
      for (let i = 0; i < SNOW; i++) {
        vel[i * 3] += (Math.random() - 0.5) * 0.09 * p
        vel[i * 3 + 1] += (0.04 + Math.random() * 0.08) * p
        vel[i * 3 + 2] += (Math.random() - 0.5) * 0.09 * p
      }
    }
    api.current.gold = () => {
      gold = 1
      api.current.shake(1.4)
    }
    api.current.light = (on) => {
      warm.intensity = on ? 3 : 0
      lights.forEach((m) => (m.emissiveIntensity = on ? 1.6 : 0.05))
      renderer.toneMappingExposure = on ? 1 : 0.7
    }

    // Tippen (ohne Ziehen) → onTap
    let down = null
    const pd = (e) => (down = { x: e.clientX, y: e.clientY })
    const pu = (e) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) api.current.onTap?.()
      down = null
    }
    renderer.domElement.addEventListener('pointerdown', pd)
    renderer.domElement.addEventListener('pointerup', pu)

    let raf
    let tm = 0
    const loop = () => {
      tm += 0.016
      for (let i = 0; i < SNOW; i++) {
        const k = i * 3
        vel[k] *= 0.95
        vel[k + 2] *= 0.95
        vel[k + 1] = vel[k + 1] * 0.95 - 0.00025
        pos[k] += vel[k] + Math.sin(tm + i) * 0.0008
        pos[k + 1] += vel[k + 1] - 0.0035
        pos[k + 2] += vel[k + 2]
        const d = Math.hypot(pos[k], pos[k + 1], pos[k + 2])
        if (d > R - 0.08) {
          const s = (R - 0.08) / d
          pos[k] *= s
          pos[k + 1] *= s
          pos[k + 2] *= s
          vel[k] *= -0.3
          vel[k + 1] *= -0.3
          vel[k + 2] *= -0.3
        }
        if (pos[k + 1] < GROUND + 0.02) {
          pos[k + 1] = R - 0.3 - Math.random() * 0.4
          pos[k] = (Math.random() - 0.5) * 1.4
          pos[k + 2] = (Math.random() - 0.5) * 1.4
        }
      }
      sg.attributes.position.needsUpdate = true
      if (wobble > 0.001) {
        wobble *= 0.93
        globe.rotation.z = Math.sin(tm * 30) * 0.12 * wobble
        globe.position.x = Math.sin(tm * 26) * 0.12 * wobble
      }
      if (gold > 0.001) {
        gold *= 0.985
        snowMat.color.setRGB(1, 1 - gold * 0.2, 1 - gold * 0.6)
        snowMat.size = 0.06 + gold * 0.05
      }
      globe.position.y = Math.sin(tm * 1.2) * 0.06
      lights.forEach((m, i) => warm.intensity > 0 && (m.emissiveIntensity = 1.1 + Math.sin(tm * 3 + i) * 0.6))
      controls.update()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    loop()

    const ro = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight)
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
    })
    ro.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      renderer.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    api.current.onTap = onTap
  }, [onTap])
  useEffect(() => {
    api.current.light?.(light)
  }, [light])
  useEffect(() => {
    if (shakeN) api.current.shake?.(1)
  }, [shakeN])
  useEffect(() => {
    if (goldN) api.current.gold?.()
  }, [goldN])

  return <div ref={host} className="h-full w-full touch-none" />
}
