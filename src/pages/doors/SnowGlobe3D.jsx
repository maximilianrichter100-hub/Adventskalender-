import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * Echte 3D-Schneekugel (three.js)
 * - 3D-Geschenk wird ausgepackt (open=true)
 * - Clay-Bild in der Mitte, Geschenke/Tannen drumrum
 * - Schnee mit eigenem Shader: Sternflocken, setzt sich am Boden ab, Schütteln wirbelt alles auf
 */
const R = 1.6
const GROUND = -0.62
const GLASS_END = Math.acos(-1.22 / R)
const SNOW = 1400

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o })
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const backOut = (x) => {
  x = clamp01(x)
  const c = 1.9
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
}

function giftsAround() {
  const g = new THREE.Group()
  const list = [[-0.78, -0.2, '#9b6ad8'], [-0.58, 0.22, '#6ab0e9'], [0.64, -0.18, '#e94b5b'], [0.84, 0.18, '#4fc08d'], [0.5, 0.42, '#f5c242']]
  for (const [x, z, c] of list) {
    const s = 0.15 + Math.random() * 0.06
    const box = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(c, { roughness: 0.4 }))
    box.position.set(x, s / 2, z)
    box.rotation.y = Math.random()
    box.add(new THREE.Mesh(new THREE.BoxGeometry(s * 1.03, s * 1.03, s * 0.22), mat('#fff3c4')))
    box.add(new THREE.Mesh(new THREE.BoxGeometry(s * 0.22, s * 1.03, s * 1.03), mat('#fff3c4')))
    box.castShadow = true
    g.add(box)
  }
  const wood = mat('#8a5a34')
  const sled = new THREE.Group()
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.17), wood)
  seat.position.y = 0.09
  sled.add(seat)
  for (const z of [-0.07, 0.07]) {
    const run = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), wood)
    run.position.set(0.18, 0.05, z)
    run.rotation.z = -Math.PI / 2
    sled.add(run)
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.012, 0.012), wood)
    bar.position.set(0, 0.01, z)
    sled.add(bar)
  }
  sled.position.set(-0.9, 0, 0.5)
  sled.rotation.y = 0.5
  g.add(sled)
  for (const [x, z, h] of [[-1.0, -0.45, 0.55], [1.02, -0.4, 0.5], [-0.72, -0.9, 0.62], [0.78, -0.88, 0.58], [-1.15, 0.15, 0.4]]) {
    const t = new THREE.Group()
    ;[[0.2, h * 0.55, h * 0.3], [0.15, h * 0.45, h * 0.58], [0.1, h * 0.35, h * 0.8]].forEach(([r, hh, y]) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 16), mat('#2f6e4a', { roughness: 0.9 }))
      c.position.y = y
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.9, hh * 0.45, 16), mat('#ffffff', { roughness: 0.95 }))
      cap.position.y = y + hh * 0.22
      t.add(c, cap)
    })
    t.position.set(x, 0, z)
    g.add(t)
  }
  return g
}

const snowVS = `
attribute float aSize; attribute float aSeed;
uniform float uTime; uniform float uPR;
varying float vSeed; varying float vBig;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_PointSize = aSize * uPR * (260.0 / -mv.z);
  vSeed = aSeed; vBig = aSize;
  gl_Position = projectionMatrix * mv;
}`
const snowFS = `
uniform float uTime; uniform float uGold; uniform float uAlpha;
varying float vSeed; varying float vBig;
void main(){
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  float a = atan(p.y, p.x) + vSeed * 6.28 + uTime * (vSeed - 0.5);
  float star = pow(abs(cos(a * 3.0)), 14.0) * smoothstep(0.5, 0.05, d);
  float shape = vBig > 0.09 ? max(soft * 0.55, star) + smoothstep(0.12, 0.0, d) : soft;
  float tw = 0.75 + 0.25 * sin(uTime * 4.0 + vSeed * 40.0);
  vec3 col = mix(vec3(1.0), vec3(1.0, 0.82, 0.45), uGold * step(0.45, vSeed));
  gl_FragColor = vec4(col, shape * tw * uAlpha);
}`

export default function SnowGlobe3D({ light, shakeN, goldN, open, onTap, onRotate, onError }) {
  const host = useRef(null)
  const api = useRef({})
  const cbs = useRef({})
  cbs.current = { onTap, onRotate, onError }

  useEffect(() => {
    const el = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch (e) {
      cbs.current.onError?.(e)
      return undefined
    }
    const PR = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(PR)
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(34, el.clientWidth / el.clientHeight, 0.1, 60)
    camera.position.set(0, 0.5, 9.2)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.enableZoom = false
    controls.enableRotate = false
    controls.minDistance = 5.2
    controls.maxDistance = 10
    controls.minPolarAngle = 0.75
    controls.maxPolarAngle = 1.8
    controls.rotateSpeed = 0.7
    controls.autoRotateSpeed = 0.7
    controls.target.set(0, -0.3, 0)
    let rotatedOnce = false
    controls.addEventListener('start', () => {
      if (!rotatedOnce && controls.enableRotate) {
        rotatedOnce = true
        setTimeout(() => cbs.current.onRotate?.(), 500)
      }
    })

    const hemi = new THREE.HemisphereLight('#fff1e0', '#30385a', 0.8)
    scene.add(hemi)
    const sun = new THREE.DirectionalLight('#ffffff', 1.3)
    sun.position.set(2, 5, 3)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.bias = -0.002
    sun.shadow.normalBias = 0.03
    scene.add(sun)
    const warm = new THREE.PointLight('#ffb35c', 4, 4.5)
    warm.position.set(0, 0.5, 0.6)
    scene.add(warm)

    // ---------- Kugel ----------
    const globe = new THREE.Group()
    scene.add(globe)
    const wood = mat('#7a4a2b', { roughness: 0.45 })
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.42, 0.62, 64), wood)
    base.position.y = -1.55
    base.receiveShadow = true
    globe.add(base)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.06, 12, 64), mat('#a86e44', { roughness: 0.35 }))
    rim.rotation.x = Math.PI / 2
    rim.position.y = -1.25
    globe.add(rim)
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.045, 10, 64), new THREE.MeshStandardMaterial({ color: '#e7c27a', metalness: 0.95, roughness: 0.2 }))
    band.rotation.x = Math.PI / 2
    band.position.y = -1.84
    globe.add(band)
    const fairy = []
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2
      const m = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffb347', emissiveIntensity: 2 })
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), m)
      b.position.set(Math.cos(a) * 1.3, -1.36, Math.sin(a) * 1.3)
      fairy.push(m)
      globe.add(b)
    }
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 96
    const cx = cv.getContext('2d')
    cx.fillStyle = '#f6e2c8'
    cx.font = 'italic bold 56px Georgia, serif'
    cx.textAlign = 'center'
    cx.fillText('Angelina & Maxi', 256, 66)
    const plateTex = new THREE.CanvasTexture(cv)
    plateTex.colorSpace = THREE.SRGBColorSpace
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.24), new THREE.MeshBasicMaterial({ map: plateTex, transparent: true }))
    plate.position.set(0, -1.6, 1.33)
    plate.rotation.x = -0.15
    globe.add(plate)

    const bowl = new THREE.Mesh(new THREE.SphereGeometry(R - 0.02, 64, 24, 0, Math.PI * 2, Math.acos(GROUND / R), Math.PI - Math.acos(GROUND / R)), mat('#eef3ff', { side: THREE.DoubleSide, roughness: 0.9 }))
    globe.add(bowl)
    const groundGeo = new THREE.CircleGeometry(Math.sqrt(R * R - GROUND * GROUND) - 0.02, 64, 0, Math.PI * 2)
    const gp = groundGeo.attributes.position
    for (let i = 0; i < gp.count; i++) gp.setZ(i, Math.max(0, 0.05 * Math.sin(gp.getX(i) * 4) * Math.cos(gp.getY(i) * 3)))
    groundGeo.computeVertexNormals()
    const ground = new THREE.Mesh(groundGeo, mat('#ffffff', { roughness: 0.85 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = GROUND
    ground.receiveShadow = true
    globe.add(ground)

    const scenery = new THREE.Group()
    scenery.position.y = GROUND
    const clayTex = new THREE.TextureLoader().load('./media/clay.png')
    clayTex.colorSpace = THREE.SRGBColorSpace
    const clayMat = new THREE.MeshBasicMaterial({ map: clayTex, transparent: true, depthWrite: false, toneMapped: false })
    const clay = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.94), clayMat)
    clay.position.set(0, 0.9, -0.05)
    clay.renderOrder = 5
    scenery.add(clay, giftsAround())
    globe.add(scenery)

    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(R, 72, 54, 0, Math.PI * 2, 0, GLASS_END),
      new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transparent: true, opacity: 0.06, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.3, depthWrite: false }),
    )
    glass.renderOrder = 10
    globe.add(glass)
    const rimMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color('#cfe0ff') } },
      vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader:
        'uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ float f = pow(1.-abs(dot(n,v)), 4.); float h = pow(max(dot(n, normalize(vec3(-0.45,0.55,0.7))),0.), 90.) + 0.5*pow(max(dot(n, normalize(vec3(0.6,-0.1,0.8))),0.), 140.); gl_FragColor = vec4(c*f*0.55 + vec3(h*0.95), f*0.55 + h*0.9); }',
    })
    const rimSphere = new THREE.Mesh(new THREE.SphereGeometry(R + 0.005, 72, 54, 0, Math.PI * 2, 0, GLASS_END), rimMat)
    rimSphere.renderOrder = 11
    globe.add(rimSphere)

    // ---------- Schnee ----------
    const pos = new Float32Array(SNOW * 3)
    const vel = new Float32Array(SNOW * 3)
    const rest = new Uint8Array(SNOW)
    const size = new Float32Array(SNOW)
    const seed = new Float32Array(SNOW)
    const RI = R - 0.07
    const spawnTop = (i) => {
      const a = Math.random() * Math.PI * 2
      const r = Math.sqrt(Math.random()) * 1.1
      pos.set([Math.cos(a) * r, 0.9 + Math.random() * 0.5, Math.sin(a) * r], i * 3)
      vel.set([0, 0, 0], i * 3)
      rest[i] = 0
    }
    const groundR = Math.sqrt(RI * RI - GROUND * GROUND) - 0.05
    const spawnGround = (i) => {
      const a = Math.random() * Math.PI * 2
      const r = Math.sqrt(Math.random()) * groundR
      pos.set([Math.cos(a) * r, GROUND + 0.02 + Math.random() * 0.02, Math.sin(a) * r], i * 3)
      vel.set([0, 0, 0], i * 3)
      rest[i] = 1
    }
    for (let i = 0; i < SNOW; i++) {
      size[i] = Math.random() < 0.12 ? 0.1 + Math.random() * 0.08 : 0.03 + Math.random() * 0.05
      seed[i] = Math.random()
      if (i % 3 === 0) {
        spawnTop(i)
        pos[i * 3 + 1] = GROUND + 0.1 + Math.random() * 1.8
      } else spawnGround(i)
    }
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    sg.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    sg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const snowU = { uTime: { value: 0 }, uPR: { value: PR }, uGold: { value: 0 }, uAlpha: { value: 1 } }
    const snow = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: snowU, vertexShader: snowVS, fragmentShader: snowFS, transparent: true, depthWrite: false }))
    snow.renderOrder = 6
    snow.frustumCulled = false
    globe.add(snow)

    // Hintergrundschnee (außerhalb, weich)
    const BG = 220
    const bgPos = new Float32Array(BG * 3)
    const bgSize = new Float32Array(BG)
    const bgSeed = new Float32Array(BG)
    for (let i = 0; i < BG; i++) {
      bgPos.set([(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, -3 - Math.random() * 6], i * 3)
      bgSize[i] = 0.06 + Math.random() * 0.12
      bgSeed[i] = Math.random() * 0.4
    }
    const bgGeo = new THREE.BufferGeometry()
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3))
    bgGeo.setAttribute('aSize', new THREE.BufferAttribute(bgSize, 1))
    bgGeo.setAttribute('aSeed', new THREE.BufferAttribute(bgSeed, 1))
    const bgSnow = new THREE.Points(bgGeo, new THREE.ShaderMaterial({ uniforms: { uTime: snowU.uTime, uPR: snowU.uPR, uGold: { value: 0 }, uAlpha: { value: 0.4 } }, vertexShader: snowVS, fragmentShader: snowFS, transparent: true, depthWrite: false }))
    bgSnow.frustumCulled = false
    scene.add(bgSnow)

    // ---------- Geschenk ----------
    const gift = new THREE.Group()
    scene.add(gift)
    const pink = new THREE.MeshPhysicalMaterial({ color: '#e8b4c4', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 })
    const lidPink = new THREE.MeshPhysicalMaterial({ color: '#f3d2dc', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 })
    const blue = new THREE.MeshPhysicalMaterial({ color: '#4366c6', roughness: 0.25, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color('#9fb6ff') })
    const S = 1.5
    const walls = []
    ;[0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry) => {
      const hinge = new THREE.Group()
      hinge.rotation.y = ry
      const w = new THREE.Group()
      w.position.z = S / 2
      const panel = new THREE.Mesh(new THREE.BoxGeometry(S, S, 0.05), pink)
      panel.position.y = S / 2
      panel.castShadow = true
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, S, 0.07), blue)
      rib.position.y = S / 2
      w.add(panel, rib)
      hinge.add(w)
      gift.add(hinge)
      walls.push(w)
    })
    gift.add(new THREE.Mesh(new THREE.BoxGeometry(S, 0.05, S), pink))
    const lid = new THREE.Group()
    lid.add(new THREE.Mesh(new THREE.BoxGeometry(S + 0.12, 0.3, S + 0.12), lidPink))
    lid.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, S + 0.14), blue))
    lid.add(new THREE.Mesh(new THREE.BoxGeometry(S + 0.14, 0.32, 0.26), blue))
    lid.position.y = S + 0.15
    gift.add(lid)
    const bowParts = []
    for (const sx of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.075, 14, 28), blue)
      loop.position.set(sx * 0.22, S + 0.55, 0)
      loop.rotation.set(0, sx * 0.4, sx * 0.55)
      gift.add(loop)
      bowParts.push({ m: loop, v: new THREE.Vector3(sx * 0.05, 0.11, (Math.random() - 0.5) * 0.04), r: sx * 0.2 })
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), blue)
    knot.position.y = S + 0.4
    gift.add(knot)
    bowParts.push({ m: knot, v: new THREE.Vector3(0, 0.13, 0.02), r: 0.1 })
    for (const sx of [-1, 1]) {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.03), blue)
      tail.position.set(sx * 0.16, S + 0.12, S / 2 + 0.1)
      tail.rotation.z = sx * 0.4
      gift.add(tail)
      bowParts.push({ m: tail, v: new THREE.Vector3(sx * 0.06, 0.06, 0.05), r: sx * 0.25 })
    }
    gift.position.y = -1.1
    gift.rotation.y = -0.6

    const CF = 260
    const cfPos = new Float32Array(CF * 3)
    const cfVel = new Float32Array(CF * 3)
    const cfCol = new Float32Array(CF * 3)
    const palette = ['#ffd27a', '#e3b3c1', '#4366c6', '#ffffff', '#ff8fb0', '#9fd3ff'].map((c) => new THREE.Color(c))
    for (let i = 0; i < CF; i++) {
      const c = palette[i % palette.length]
      cfCol.set([c.r, c.g, c.b], i * 3)
    }
    const cfGeo = new THREE.BufferGeometry()
    cfGeo.setAttribute('position', new THREE.BufferAttribute(cfPos, 3))
    cfGeo.setAttribute('color', new THREE.BufferAttribute(cfCol, 3))
    const cfMat = new THREE.PointsMaterial({ size: 0.11, vertexColors: true, transparent: true, opacity: 0, depthWrite: false })
    const confettiPts = new THREE.Points(cfGeo, cfMat)
    confettiPts.frustumCulled = false
    scene.add(confettiPts)
    const burst = new THREE.PointLight('#ffd08a', 0, 9)
    burst.position.set(0, 0.2, 1.2)
    scene.add(burst)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: '#ffe3a3', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }))
    ring.position.y = -0.3
    scene.add(ring)

    globe.scale.setScalar(0.001)

    let openStart = -1
    let wobble = 0
    let gold = 0
    let lightOn = true

    api.current.open = () => {
      if (openStart >= 0) return
      openStart = performance.now()
      for (let i = 0; i < CF; i++) {
        cfPos.set([(Math.random() - 0.5) * 0.6, 0.4, (Math.random() - 0.5) * 0.6], i * 3)
        const a = Math.random() * Math.PI * 2
        const u = 0.03 + Math.random() * 0.09
        cfVel.set([Math.cos(a) * u, 0.1 + Math.random() * 0.14, Math.sin(a) * u], i * 3)
      }
    }
    api.current.shake = (p = 1) => {
      wobble = Math.min(1.8, wobble + 1)
      for (let i = 0; i < SNOW; i++) {
        const k = i * 3
        const x = pos[k]
        const z = pos[k + 2]
        rest[i] = 0
        vel[k] += ((Math.random() - 0.5) * 0.1 - z * 0.06) * p
        vel[k + 1] += (0.05 + Math.random() * 0.13) * p
        vel[k + 2] += ((Math.random() - 0.5) * 0.1 + x * 0.06) * p
      }
    }
    api.current.gold = () => {
      gold = 1
      api.current.shake(1.2)
    }
    api.current.light = (on) => {
      lightOn = on
    }

    let down = null
    const pd = (e) => (down = { x: e.clientX, y: e.clientY, t: performance.now() })
    const pu = (e) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10 && performance.now() - down.t < 500) cbs.current.onTap?.()
      down = null
    }
    renderer.domElement.addEventListener('pointerdown', pd)
    renderer.domElement.addEventListener('pointerup', pu)

    const clock = new THREE.Clock()
    let tm = 0
    let raf
    let lightMix = 1
    const loop = () => {
      const dt = Math.min(0.05, clock.getDelta())
      const f = dt * 60
      tm += dt
      snowU.uTime.value = tm

      const t = openStart < 0 ? -1 : (performance.now() - openStart) / 1000
      if (t < 0) {
        gift.position.y = -1.1 + Math.sin(tm * 2) * 0.08
        gift.rotation.z = tm % 2.6 > 2.15 ? Math.sin(tm * 42) * 0.09 : 0
        gift.rotation.y = -0.6 + Math.sin(tm * 0.8) * 0.3
      } else if (t < 4.2) {
        const pre = clamp01(t / 0.5)
        if (t < 0.5) {
          gift.rotation.z = Math.sin(t * 70) * 0.12 * pre
          gift.scale.set(1 + pre * 0.06, 1 - pre * 0.08, 1 + pre * 0.06)
        } else gift.rotation.z = 0
        if (t > 0.45) {
          for (const b of bowParts) {
            b.m.position.addScaledVector(b.v, f)
            b.v.y -= 0.004 * f
            b.m.rotation.x += b.r * f
            b.m.rotation.z += b.r * 0.7 * f
          }
        }
        const lt = clamp01((t - 0.55) / 0.9)
        lid.position.y = S + 0.15 + lt * lt * 7
        lid.position.x = lt * 3
        lid.rotation.z = lt * 3
        lid.rotation.x = lt * 1.2
        walls.forEach((w) => (w.rotation.x = backOut((t - 0.75) / 0.6) * 1.62))
        burst.intensity = t > 0.7 && t < 2.6 ? Math.sin(((t - 0.7) / 1.9) * Math.PI) * 30 : 0
        cfMat.opacity = t > 0.7 ? Math.max(0, Math.min(1, 1 - (t - 2.2) / 1.6)) : 0
        if (t > 0.7) {
          for (let i = 0; i < CF * 3; i += 3) {
            cfPos[i] += cfVel[i] * f
            cfPos[i + 1] += cfVel[i + 1] * f
            cfPos[i + 2] += cfVel[i + 2] * f
            cfVel[i + 1] -= 0.0035 * f
            cfVel[i] *= 0.99
            cfVel[i + 2] *= 0.99
          }
          cfGeo.attributes.position.needsUpdate = true
        }
        globe.scale.setScalar(Math.max(0.001, backOut((t - 1.2) / 1.0)))
        const rt = clamp01((t - 1.6) / 1.2)
        ring.scale.setScalar(1 + rt * 3.5)
        ring.material.opacity = t > 1.6 ? (1 - rt) * 0.8 : 0
        const ft = clamp01((t - 2.1) / 0.7)
        if (t >= 0.5) gift.scale.setScalar(Math.max(0.001, 1 - ft))
        gift.position.y = -1.1 - ft * 0.6
        if (t > 2.4 && !controls.enableRotate) {
          controls.enableRotate = true
          controls.enableZoom = true
          controls.autoRotate = true
          api.current.gold?.()
        }
        if (t > 2.85) gift.visible = false
      } else {
        gift.visible = false
        confettiPts.visible = false
        ring.visible = false
        burst.intensity = 0
        globe.scale.setScalar(1)
      }
      const rise = openStart < 0 ? 0 : clamp01((t - 1.2) / 1.0)
      globe.position.y = Math.sin(tm * 1.2) * 0.06 - (1 - rise) * 1.2

      if (wobble > 0.001) {
        wobble *= Math.pow(0.93, f)
        globe.rotation.z = Math.sin(tm * 30) * 0.16 * wobble
        globe.rotation.x = Math.sin(tm * 23) * 0.1 * wobble
        globe.position.x = Math.sin(tm * 26) * 0.2 * wobble
        globe.position.z = Math.cos(tm * 21) * 0.12 * wobble
      }

      for (let i = 0; i < SNOW; i++) {
        const k = i * 3
        if (rest[i]) {
          if (Math.random() < 0.0009 * f) spawnTop(i)
          continue
        }
        const fall = 0.0028 + size[i] * 0.012
        const damp = Math.pow(0.955, f)
        vel[k] = vel[k] * damp + Math.sin(tm * 0.9 + pos[k + 1] * 3 + seed[i] * 9) * 0.00022 * f
        vel[k + 2] = vel[k + 2] * damp + Math.cos(tm * 0.8 + pos[k] * 3 + seed[i] * 7) * 0.00022 * f
        vel[k + 1] = vel[k + 1] * damp - 0.0002 * f
        pos[k] += vel[k] * f
        pos[k + 1] += (vel[k + 1] - fall) * f
        pos[k + 2] += vel[k + 2] * f
        const d = Math.hypot(pos[k], pos[k + 1], pos[k + 2])
        if (d > RI) {
          const s = RI / d
          pos[k] *= s
          pos[k + 1] *= s
          pos[k + 2] *= s
          vel[k] *= -0.3
          vel[k + 1] *= -0.3
          vel[k + 2] *= -0.3
        }
        if (pos[k + 1] < GROUND + 0.02) {
          pos[k + 1] = GROUND + 0.015 + Math.random() * 0.02
          rest[i] = 1
        }
      }
      sg.attributes.position.needsUpdate = true
      for (let i = 0; i < BG; i++) {
        const k = i * 3
        bgPos[k + 1] -= (0.004 + bgSize[i] * 0.02) * f
        bgPos[k] += Math.sin(tm + i) * 0.002 * f
        if (bgPos[k + 1] < -5) bgPos[k + 1] = 5
      }
      bgGeo.attributes.position.needsUpdate = true

      if (gold > 0.001) gold *= Math.pow(0.988, f)
      snowU.uGold.value = gold

      lightMix += ((lightOn ? 1 : 0) - lightMix) * Math.min(1, 0.08 * f)
      warm.intensity = 4 * lightMix
      hemi.intensity = 0.3 + 0.5 * lightMix
      sun.intensity = 0.3 + 1.0 * lightMix
      clayMat.color.setScalar(0.5 + 0.5 * lightMix)
      fairy.forEach((m, i) => (m.emissiveIntensity = 0.05 + (1.4 + Math.sin(tm * 3 + i * 1.7) * 0.8) * lightMix))

      // Bild immer zur Kamera drehen
      clay.rotation.y = Math.atan2(camera.position.x, camera.position.z)
      controls.update()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    loop()

    const ro = new ResizeObserver(() => {
      if (!el.clientWidth) return
      renderer.setSize(el.clientWidth, el.clientHeight)
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
    })
    ro.observe(el)
    const onLost = (e) => {
      e.preventDefault()
      cbs.current.onError?.(e)
    }
    renderer.domElement.addEventListener('webglcontextlost', onLost)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      renderer.dispose()
      pmrem.dispose()
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
    }
  }, [])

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
