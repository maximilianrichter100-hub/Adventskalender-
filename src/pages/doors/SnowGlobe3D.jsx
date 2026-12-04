import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Echte 3D-Schneekugel: drehen per Finger, Schnee in der Kugel, wir beide + Baum */
const R = 1.6 // Kugelradius
const GROUND = -0.62
const SNOW = 1100

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o })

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

export default function SnowGlobe3D({ light, shakeN, goldN, onTap, open }) {
  const host = useRef(null)
  const api = useRef({})

  useEffect(() => {
    const el = host.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(34, el.clientWidth / el.clientHeight, 0.1, 50)
    camera.position.set(0, 0.7, 8)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 4.6
    controls.maxDistance = 9
    controls.minPolarAngle = 0.7
    controls.maxPolarAngle = 1.85
    controls.autoRotate = false
    controls.autoRotateSpeed = 0.8
    controls.target.set(0, -0.3, 0)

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
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.045, 10, 64), new THREE.MeshStandardMaterial({ color: '#e7c27a', metalness: 0.9, roughness: 0.25 }))
    band.rotation.x = Math.PI / 2
    band.position.y = -1.84
    globe.add(band)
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
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(R - 0.02, 48, 24, 0, Math.PI * 2, capT, Math.PI - capT), mat('#f4f7ff', { side: THREE.DoubleSide }))
    globe.add(bowl)
    const ground = new THREE.Mesh(new THREE.CircleGeometry(Math.sqrt(R * R - GROUND * GROUND) - 0.02, 48), mat('#ffffff', { roughness: 0.9 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = GROUND
    ground.receiveShadow = true
    globe.add(ground)

    // Szene: unser Clay-Bild in der Mitte (dreht sich immer zur Kamera), Geschenke drumrum
    const lights = []
    const scenery = new THREE.Group()
    scenery.position.y = GROUND
    const clayTex = new THREE.TextureLoader().load('./media/clay.png')
    clayTex.colorSpace = THREE.SRGBColorSpace
    const clayMat = new THREE.MeshBasicMaterial({ map: clayTex, transparent: true, depthWrite: false, toneMapped: false })
    const clay = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.94), clayMat)
    clay.position.set(0, 0.9, -0.05)
    clay.renderOrder = 5
    scenery.add(clay, gifts())
    // kleine Schneetannen
    for (const [x, z] of [[-0.95, -0.4], [1.0, -0.35], [-0.7, -0.85], [0.75, -0.85]]) {
      const st = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 14), mat('#e9f2ec'))
      st.position.set(x, 0.25, z)
      scenery.add(st)
    }
    globe.add(scenery)
    globe.scale.setScalar(0.001)

    // ---------- 3D-Geschenk ----------
    const gift = new THREE.Group()
    scene.add(gift)
    const pink = mat('#e3b3c1', { roughness: 0.5 })
    const blue = mat('#4366c6', { roughness: 0.4 })
    const S = 1.5
    const walls = []
    const mkWall = (rotY) => {
      const hinge = new THREE.Group()
      hinge.rotation.y = rotY
      const w = new THREE.Group()
      w.position.z = S / 2
      const panel = new THREE.Mesh(new THREE.BoxGeometry(S, S, 0.04), pink)
      panel.position.y = S / 2
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, S, 0.05), blue)
      rib.position.y = S / 2
      w.add(panel, rib)
      hinge.add(w)
      gift.add(hinge)
      walls.push(w)
    }
    ;[0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(mkWall)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(S, 0.04, S), pink)
    gift.add(floor)
    const lid = new THREE.Group()
    const lidBox = new THREE.Mesh(new THREE.BoxGeometry(S + 0.12, 0.3, S + 0.12), mat('#f3dbe2', { roughness: 0.5 }))
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, S + 0.14), blue)
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(S + 0.14, 0.32, 0.26), blue)
    lid.add(lidBox, r1, r2)
    const bow = new THREE.Group()
    for (const sx of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 12, 24), blue)
      loop.position.set(sx * 0.2, 0.3, 0)
      loop.rotation.set(0, sx * 0.4, sx * 0.5)
      bow.add(loop)
    }
    bow.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), blue))
    bow.position.y = 0.18
    lid.add(bow)
    lid.position.y = S + 0.15
    gift.add(lid)
    gift.position.y = -1.0
    gift.rotation.y = -0.6

    // Funken beim Öffnen
    const SP = 160
    const spPos = new Float32Array(SP * 3)
    const spVel = new Float32Array(SP * 3)
    const spGeo = new THREE.BufferGeometry()
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3))
    const spMat = new THREE.PointsMaterial({ size: 0.12, color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
    scene.add(new THREE.Points(spGeo, spMat))
    const burst = new THREE.PointLight('#ffd08a', 0, 8)
    burst.position.set(0, 0, 1)
    scene.add(burst)
    let openT = -1
    let openStart = 0
    api.current.open = () => {
      if (openT >= 0) return
      openT = 0
      openStart = performance.now()
      for (let i = 0; i < SP; i++) {
        spPos.set([0, -0.2, 0], i * 3)
        const a = Math.random() * Math.PI * 2
        const u = Math.random()
        spVel.set([Math.cos(a) * u * 0.09, 0.05 + Math.random() * 0.12, Math.sin(a) * u * 0.09], i * 3)
      }
    }
    const ease = (x) => Math.min(1, Math.max(0, x))
    const back = (x) => {
      x = ease(x)
      const c = 1.9
      return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
    }

    // Glas
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(R, 72, 54, 0, Math.PI * 2, 0, Math.acos(-1.22 / R)),
      new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0, transparent: true, opacity: 0.07, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.3, depthWrite: false }),
    )
    glass.renderOrder = 10
    // weicher Rand-Schimmer (Fresnel)
    const rimMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color('#cfe0ff') } },
      vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ float f = pow(1.-abs(dot(n,v)), 4.); float h = pow(max(dot(n, normalize(vec3(-0.45,0.55,0.7))),0.), 90.) + 0.5*pow(max(dot(n, normalize(vec3(0.6,-0.1,0.8))),0.), 140.); float a = f*0.55 + h*0.9; gl_FragColor = vec4(c*f*0.55 + vec3(h*0.95), a); }',
    })
    const rimSphere = new THREE.Mesh(new THREE.SphereGeometry(R + 0.005, 72, 54, 0, Math.PI * 2, 0, Math.acos(-1.22 / R)), rimMat)
    rimSphere.renderOrder = 11
    globe.add(rimSphere)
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
    const snowMat = new THREE.PointsMaterial({ size: 0.05, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, color: '#ffffff' })
    const snow = new THREE.Points(sg, snowMat)
    globe.add(snow)

    let wobble = 0
    let gold = 0
    api.current.shake = (p = 1) => {
      wobble = Math.min(1.6, wobble + 1)
      for (let i = 0; i < SNOW; i++) {
        const x = pos[i * 3]
        const z = pos[i * 3 + 2]
        vel[i * 3] += ((Math.random() - 0.5) * 0.16 - z * 0.05) * p
        vel[i * 3 + 1] += (0.06 + Math.random() * 0.14) * p
        vel[i * 3 + 2] += ((Math.random() - 0.5) * 0.16 + x * 0.05) * p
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
      clayMat.color.setScalar(on ? 1 : 0.62)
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
    const clock = new THREE.Clock()
    const loop = () => {
      const dt = Math.min(0.05, clock.getDelta())
      tm += dt
      for (let i = 0; i < SNOW; i++) {
        const k = i * 3
        vel[k] *= 0.95
        vel[k + 2] *= 0.95
        vel[k + 1] = vel[k + 1] * 0.955 - 0.0002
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
        globe.rotation.z = Math.sin(tm * 30) * 0.16 * wobble
        globe.rotation.x = Math.sin(tm * 23) * 0.1 * wobble
        globe.position.x = Math.sin(tm * 26) * 0.18 * wobble
        globe.position.z = Math.cos(tm * 21) * 0.1 * wobble
      }
      if (gold > 0.001) {
        gold *= 0.985
        snowMat.color.setRGB(1, 1 - gold * 0.2, 1 - gold * 0.6)
        snowMat.size = 0.05 + gold * 0.05
      }
      if (openT < 0) {
        // Geschenk wartet: schweben + ungeduldig ruckeln
        gift.position.y = -1.0 + Math.sin(tm * 2) * 0.08
        const w = tm % 2.6 > 2.1 ? Math.sin(tm * 40) * 0.08 : 0
        gift.rotation.z = w
        gift.rotation.y = -0.6 + Math.sin(tm * 0.8) * 0.25
      } else if (openT < 4) {
        openT = (performance.now() - openStart) / 1000
        const t = openT
        bow.scale.setScalar(Math.max(0.001, 1 - ease(t / 0.25)))
        lid.position.y = S + 0.15 + ease((t - 0.15) / 0.8) ** 2 * 6
        lid.rotation.z = ease((t - 0.15) / 0.8) * 2.5
        lid.position.x = ease((t - 0.15) / 0.8) * 2.5
        walls.forEach((w) => (w.rotation.x = ease((t - 0.55) / 0.7) * 1.75))
        burst.intensity = t > 0.5 && t < 2 ? Math.sin(((t - 0.5) / 1.5) * Math.PI) * 25 : 0
        spMat.opacity = t > 0.5 ? Math.max(0, 1 - (t - 0.5) / 2) : 0
        if (t > 0.5) {
          for (let i = 0; i < SP * 3; i += 3) {
            spPos[i] += spVel[i]
            spPos[i + 1] += spVel[i + 1]
            spPos[i + 2] += spVel[i + 2]
            spVel[i + 1] -= 0.002
          }
          spGeo.attributes.position.needsUpdate = true
        }
        const g = back((t - 1.1) / 1.1)
        globe.scale.setScalar(Math.max(0.001, g))
        gift.scale.setScalar(Math.max(0.001, 1 - ease((t - 2.0) / 0.8)))
        if (t > 2.3 && !controls.autoRotate) {
          controls.autoRotate = true
          api.current.gold?.()
        }
        if (t >= 2.85) gift.visible = false
      }
      globe.position.y = Math.sin(tm * 1.2) * 0.06 + (openT < 2.2 ? (1 - ease((openT - 1.1) / 1.1)) * -1.2 : 0)
      // Bild immer zur Kamera drehen
      clay.rotation.y = Math.atan2(camera.position.x, camera.position.z) - globe.rotation.y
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
  useEffect(() => {
    if (open) api.current.open?.()
  }, [open])

  return <div ref={host} className="h-full w-full touch-none" />
}
