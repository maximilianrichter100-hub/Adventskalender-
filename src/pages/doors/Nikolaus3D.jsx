import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Nikolaus-Abenteuer in 3D
 * Stufe 0: 3 goldene Sterne vor dem Haus finden (antippen)
 * Stufe 1: rote Tür antippen → schwingt auf
 * Stufe 2: blaue Tür 3× anklopfen
 * Stufe 3: goldene Tür gedrückt halten und aufdrücken
 * Stufe 4: Nikolaus erscheint, winkt, Geschenke fliegen aus dem Sack
 */
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o })
const ease = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3

function makeDoor(color, deco) {
  const hinge = new THREE.Group()
  const door = new THREE.Group()
  const W = 1.2
  const H = 2.2
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.1), mat(color, { roughness: 0.4 }))
  body.position.set(W / 2, H / 2, 0)
  door.add(body)
  for (const [y, h] of [[0.55, 0.7], [1.5, 0.9]]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, h, 0.04), mat(new THREE.Color(color).multiplyScalar(0.8), { roughness: 0.45 }))
    panel.position.set(W / 2, y, 0.06)
    door.add(panel)
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), mat('#e7c27a', { metalness: 0.9, roughness: 0.2 }))
  knob.position.set(W - 0.14, 1.05, 0.1)
  door.add(knob)
  if (deco === 'wreath') {
    const wr = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 12, 32), mat('#2f6e4a', { roughness: 0.9 }))
    wr.position.set(W / 2, 1.6, 0.12)
    door.add(wr)
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mat('#e33b4b', { emissive: '#600', roughness: 0.3 }))
      b.position.set(W / 2 + Math.cos(a) * 0.24, 1.6 + Math.sin(a) * 0.24, 0.18)
      door.add(b)
    }
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.025, 8, 16), mat('#e33b4b'))
    bow.position.set(W / 2, 1.36, 0.18)
    door.add(bow)
  }
  if (deco === 'star') {
    const sh = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.1 : 0.24
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2
      i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    const st = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), mat('#ffd27a', { emissive: '#ffb347', emissiveIntensity: 0.6, metalness: 0.5 }))
    st.position.set(W / 2, 1.6, 0.1)
    door.add(st)
  }
  if (deco === 'gold') {
    const orn = new THREE.Mesh(new THREE.TorusKnotGeometry(0.14, 0.04, 64, 8), mat('#fff3c4', { metalness: 1, roughness: 0.15 }))
    orn.position.set(W / 2, 1.6, 0.14)
    door.add(orn)
  }
  door.position.x = -W / 2
  hinge.position.x = -W / 2
  hinge.add(door)
  door.position.x = 0
  return { hinge, door, body }
}

function wall(z, color, scene) {
  const m = mat(color, { roughness: 0.85 })
  const left = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.2), m)
  left.position.set(-1.8, 1.6, z)
  const right = left.clone()
  right.position.x = 1.8
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.2), m)
  top.position.set(0, 2.7, z)
  const fm = mat('#f6efe2', { roughness: 0.5 })
  for (const x of [-0.66, 0.66]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.3, 0.26), fm)
    bar.position.set(x, 1.15, z)
    scene.add(bar)
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 0.26), fm)
  lintel.position.set(0, 2.25, z)
  scene.add(left, right, top, lintel)
}

function room(z0, z1, color, scene, lights) {
  const len = z0 - z1
  const mid = (z0 + z1) / 2
  const side = mat(color, { roughness: 0.9 })
  for (const x of [-3, 3]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, len), side)
    w.position.set(x, 1.6, mid)
    scene.add(w)
  }
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(6, 0.2, len), mat('#f3e9dc'))
  ceil.position.set(0, 3.2, mid)
  scene.add(ceil)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(6, 0.1, len), mat('#8a5a34', { roughness: 0.5 }))
  floor.position.set(0, -0.05, mid)
  floor.receiveShadow = true
  scene.add(floor)
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.02, 40), mat('#b8404f', { roughness: 1 }))
  rug.position.set(0, 0.01, mid)
  scene.add(rug)
  // Lichterkette an beiden Wänden
  for (const x of [-2.88, 2.88]) {
    for (let i = 0; i < 9; i++) {
      const z = z0 - 0.3 - (i / 8) * (len - 0.6)
      const m = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: ['#ffb347', '#ff6b6b', '#7fb2ff'][i % 3], emissiveIntensity: 2 })
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), m)
      b.position.set(x, 2.75 - Math.sin((i / 8) * Math.PI) * 0.35, z)
      lights.push(m)
      scene.add(b)
    }
  }
  const pl = new THREE.PointLight('#ffc27a', 5, 7)
  pl.position.set(0, 2.6, mid)
  scene.add(pl)
}

function makeNikolaus() {
  const g = new THREE.Group()
  const red = mat('#c8263a', { roughness: 0.55 })
  const white = mat('#ffffff', { roughness: 0.95 })
  const skin = mat('#f2c9a8', { roughness: 0.5 })
  const black = mat('#1b1b1f', { roughness: 0.4 })
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.62, 1.35, 28), red)
  robe.position.y = 0.72
  g.add(robe)
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 10, 32), white)
  hem.rotation.x = Math.PI / 2
  hem.position.y = 0.08
  g.add(hem)
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.05), white)
  front.position.set(0, 0.72, 0.5)
  front.rotation.x = -0.2
  g.add(front)
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.05, 8, 32), black)
  belt.rotation.x = Math.PI / 2
  belt.position.y = 0.82
  g.add(belt)
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.04), mat('#e7c27a', { metalness: 0.9, roughness: 0.2 }))
  buckle.position.set(0, 0.82, 0.48)
  g.add(buckle)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), skin)
  head.position.y = 1.62
  g.add(head)
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 20), white)
  beard.scale.set(1, 1.25, 0.7)
  beard.position.set(0, 1.45, 0.1)
  g.add(beard)
  for (const sx of [-1, 1]) {
    const mus = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), white)
    mus.scale.set(1.3, 0.6, 0.8)
    mus.position.set(sx * 0.08, 1.56, 0.22)
    g.add(mus)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), black)
    eye.position.set(sx * 0.085, 1.7, 0.2)
    g.add(eye)
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.03), white)
    brow.position.set(sx * 0.09, 1.77, 0.2)
    g.add(brow)
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), mat('#e89a8a'))
  nose.position.set(0, 1.63, 0.24)
  g.add(nose)
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.55, 24), red)
  hat.position.set(0.04, 2.02, -0.02)
  hat.rotation.z = -0.35
  g.add(hat)
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.06, 10, 28), white)
  brim.rotation.x = Math.PI / 2
  brim.position.y = 1.8
  g.add(brim)
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), white)
  pom.position.set(0.24, 2.22, -0.02)
  g.add(pom)
  const arms = []
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Group()
    shoulder.position.set(sx * 0.38, 1.25, 0)
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.55, 14), red)
    arm.position.y = -0.27
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.04, 8, 16), white)
    cuff.rotation.x = Math.PI / 2
    cuff.position.y = -0.53
    const mitt = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), mat('#2f6e4a'))
    mitt.position.y = -0.63
    shoulder.add(arm, cuff, mitt)
    shoulder.rotation.z = sx * 0.35
    g.add(shoulder)
    arms.push(shoulder)
  }
  for (const sx of [-1, 1]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.32), black)
    boot.position.set(sx * 0.18, 0.07, 0.25)
    g.add(boot)
  }
  // Sack
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), mat('#9a6a3e', { roughness: 1 }))
  sack.scale.set(1, 1.15, 0.9)
  sack.position.set(0.95, 0.5, -0.1)
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16), mat('#d8b24a'))
  tie.rotation.x = Math.PI / 2
  tie.position.set(0.95, 1.0, -0.1)
  g.add(sack, tie)
  g.traverse((o) => o.isMesh && (o.castShadow = true))
  return { group: g, arms, sack }
}

export default function Nikolaus3D({ onEvent, onError }) {
  const host = useRef(null)
  const cb = useRef({})
  cb.current = { onEvent, onError }

  useEffect(() => {
    const el = host.current
    const emit = (n, d) => cb.current.onEvent?.(n, d)
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    } catch (e) {
      cb.current.onError?.(e)
      return undefined
    }
    const PR = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(PR)
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#141a33')
    scene.fog = new THREE.Fog('#141a33', 9, 22)
    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.05, 60)
    const aspect = el.clientWidth / el.clientHeight
    const Z0 = aspect < 1 ? 5.4 + (1 - aspect) * 7 : 5.4
    camera.position.set(0, 1.6, Z0)
    const look = new THREE.Vector3(0, 1.4, 0)

    scene.add(new THREE.HemisphereLight('#9fb6ff', '#2a2030', 0.55))
    const moon = new THREE.DirectionalLight('#cfdcff', 0.7)
    moon.position.set(-3, 6, 5)
    moon.castShadow = true
    scene.add(moon)

    // ---------- Draußen ----------
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), mat('#eef3ff', { roughness: 0.95 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.z = 6
    ground.receiveShadow = true
    scene.add(ground)
    wall(0, '#e8b4c4', scene)
    // Dach / Hausfront oben
    const roof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.3, 1.2), mat('#ffffff'))
    roof.position.set(0, 3.3, 0.3)
    scene.add(roof)
    // Hausnummer
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 128
    const cx = cv.getContext('2d')
    cx.fillStyle = '#4366c6'
    cx.font = 'bold 72px Georgia, serif'
    cx.textAlign = 'center'
    cx.fillText('700 Hunt Lane', 256, 88)
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true }))
    sign.position.set(-1.65, 2.75, 0.12)
    sign.scale.setScalar(0.85)
    scene.add(sign)
    // Laternen
    const outsideLights = []
    for (const x of [-0.95, 0.95]) {
      const lm = new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffc86b', emissiveIntensity: 3 })
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), lm)
      l.position.set(x, 1.7, 0.2)
      outsideLights.push(lm)
      scene.add(l)
      const pl = new THREE.PointLight('#ffbf6b', 2.2, 4)
      pl.position.set(x, 1.7, 0.6)
      scene.add(pl)
    }
    // Tanne links + Schneemann rechts
    const tree = new THREE.Group()
    ;[[0.7, 1.0, 0.6], [0.55, 0.9, 1.3], [0.38, 0.8, 1.9]].forEach(([r, h, y]) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 20), mat('#2f6e4a', { roughness: 0.9 }))
      c.position.y = y
      c.castShadow = true
      tree.add(c)
    })
    tree.position.set(-1.9, 0, 1.5)
    scene.add(tree)
    const sm = new THREE.Group()
    ;[[0.36, 0.34], [0.26, 0.9], [0.19, 1.32]].forEach(([r, y]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), mat('#ffffff', { roughness: 0.9 }))
      b.position.y = y
      sm.add(b)
    })
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 10), mat('#ff8a2a'))
    nose.rotation.x = Math.PI / 2
    nose.position.set(0, 1.32, 0.25)
    sm.add(nose)
    sm.position.set(1.85, 0, 1.7)
    sm.rotation.y = -0.4
    scene.add(sm)

    // Sterne zum Finden
    const starShape = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.11 : 0.26
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2
      i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 })
    starGeo.center()
    const stars = []
    for (const p of [[-1.9, 2.5, 1.5], [1.85, 1.85, 1.85], [1.3, 2.95, 0.35]]) {
      const m = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb347', emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.25 }))
      m.position.set(...p)
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 8), new THREE.MeshBasicMaterial({ visible: false }))
      m.add(hit)
      scene.add(m)
      stars.push({ m, hit, home: new THREE.Vector3(...p), found: false, t: 0 })
    }
    // Schloss an der roten Tür (3 Lämpchen)
    const lockLamps = []
    for (let i = 0; i < 3; i++) {
      const lm = new THREE.MeshStandardMaterial({ color: '#555', emissive: '#000', roughness: 0.3 })
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), lm)
      l.position.set(-0.25 + i * 0.25, 2.38, 0.18)
      lockLamps.push(lm)
      scene.add(l)
    }

    // ---------- Türen + Räume ----------
    const lights = []
    const d1 = makeDoor('#c8263a', 'wreath')
    d1.hinge.position.set(-0.6, 0, 0.05)
    scene.add(d1.hinge)
    room(-0.1, -4, '#f6dfe6', scene, lights)
    wall(-4, '#f6dfe6', scene)
    const d2 = makeDoor('#4366c6', 'star')
    d2.hinge.position.set(-0.6, 0, -3.95)
    scene.add(d2.hinge)
    room(-4.1, -8, '#dfe7fb', scene, lights)
    wall(-8, '#dfe7fb', scene)
    const d3 = makeDoor('#d9a93b', 'gold')
    d3.body.material = mat('#e0b04a', { metalness: 0.35, roughness: 0.3, emissive: '#5a3a00', emissiveIntensity: 0.4 })
    d3.hinge.position.set(-0.6, 0, -7.95)
    scene.add(d3.hinge)
    room(-8.1, -14, '#fbeedd', scene, lights)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 0.2), mat('#f3d8c4'))
    backWall.position.set(0, 1.6, -14)
    scene.add(backWall)
    // Kamin mit Feuer + Strumpf
    const fire = new THREE.Group()
    const fp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 0.5), mat('#a8473a', { roughness: 0.9 }))
    fp.position.y = 0.65
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.62), mat('#f6efe2'))
    mantel.position.y = 1.35
    const hole = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 0.52), mat('#1a1010'))
    hole.position.y = 0.45
    const flameMat = new THREE.MeshBasicMaterial({ color: '#ff9a3c' })
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 12), flameMat)
    flame.position.set(0, 0.38, 0.1)
    const stocking = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.06), mat('#c8263a'))
    stocking.position.set(0.55, 1.1, 0.3)
    fire.add(fp, mantel, hole, flame, stocking)
    fire.position.set(-1.6, 0, -13.7)
    scene.add(fire)
    const fireLight = new THREE.PointLight('#ff8a3c', 4, 5)
    fireLight.position.set(-1.6, 0.6, -13)
    scene.add(fireLight)
    const tree2 = tree.clone()
    tree2.position.set(1.9, 0, -13.2)
    scene.add(tree2)
    for (let i = 0; i < 18; i++) {
      const y = 0.3 + Math.random() * 1.7
      const r = (2.2 - y) * 0.32 + 0.05
      const a = Math.random() * Math.PI * 2
      const m = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: ['#ffb347', '#ff6b6b', '#7fb2ff'][i % 3], emissiveIntensity: 2 })
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), m)
      b.position.set(1.9 + Math.cos(a) * r, y, -13.2 + Math.sin(a) * r)
      lights.push(m)
      scene.add(b)
    }

    // Nikolaus
    const nik = makeNikolaus()
    nik.group.position.set(0, 0, -12.7)
    nik.group.scale.setScalar(0.001)
    scene.add(nik.group)
    const giftBoxes = []
    const gcols = ['#e94b5b', '#4366c6', '#f5c242', '#4fc08d', '#c46ad8', '#e8b4c4']
    for (let i = 0; i < 6; i++) {
      const s = 0.22 + Math.random() * 0.1
      const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(gcols[i], { roughness: 0.35 }))
      b.add(new THREE.Mesh(new THREE.BoxGeometry(s * 1.03, s * 1.03, s * 0.22), mat('#fff3c4')))
      b.visible = false
      scene.add(b)
      const target = new THREE.Vector3(-1.4 + i * 0.55, s / 2, -11.7 + (i % 2) * 0.5)
      giftBoxes.push({ b, target })
    }
    // Funken
    const SP = 200
    const spPos = new Float32Array(SP * 3)
    const spVel = new Float32Array(SP * 3)
    const spGeo = new THREE.BufferGeometry()
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3))
    const spMat = new THREE.PointsMaterial({ size: 0.08, color: '#ffe2a0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    const sparks = new THREE.Points(spGeo, spMat)
    sparks.frustumCulled = false
    scene.add(sparks)
    let sparkT = -1
    const sparkAt = (v) => {
      sparkT = 0
      for (let i = 0; i < SP; i++) {
        spPos.set([v.x, v.y, v.z], i * 3)
        const a = Math.random() * Math.PI * 2
        const u = Math.random() * 0.06
        spVel.set([Math.cos(a) * u, 0.02 + Math.random() * 0.07, Math.sin(a) * u], i * 3)
      }
    }

    // Schnee draußen
    const SN = 600
    const snPos = new Float32Array(SN * 3)
    for (let i = 0; i < SN; i++) snPos.set([(Math.random() - 0.5) * 14, Math.random() * 7, Math.random() * 8 - 1], i * 3)
    const snGeo = new THREE.BufferGeometry()
    snGeo.setAttribute('position', new THREE.BufferAttribute(snPos, 3))
    const dot = document.createElement('canvas')
    dot.width = dot.height = 32
    const dc = dot.getContext('2d')
    const gr = dc.createRadialGradient(16, 16, 0, 16, 16, 16)
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    dc.fillStyle = gr
    dc.fillRect(0, 0, 32, 32)
    const snow = new THREE.Points(snGeo, new THREE.PointsMaterial({ size: 0.07, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false }))
    scene.add(snow)

    // ---------- Ablauf ----------
    let stage = 0
    let found = 0
    let knocks = 0
    let knockShake = 0
    let hold = 0
    let holding = false
    const opened = [-1, -1, -1]
    let nikT = -1
    let doneSent = false
    const camFrom = new THREE.Vector3()
    const camTo = new THREE.Vector3(0, 1.6, Z0)
    const lookFrom = new THREE.Vector3()
    const lookTo = new THREE.Vector3(0, 1.4, 0)
    let camT = 1
    const moveCam = (pos, tgt) => {
      camFrom.copy(camera.position)
      lookFrom.copy(look)
      camTo.copy(pos)
      lookTo.copy(tgt)
      camT = 0
    }
    const openDoor = (i) => {
      opened[i] = performance.now()
      emit('door', i + 1)
      const z = [0, -4, -8][i]
      setTimeout(() => {
        if (i < 2) moveCam(new THREE.Vector3(0, 1.5, z - 0.4), new THREE.Vector3(0, 1.3, z - 4))
        else moveCam(new THREE.Vector3(0, 1.55, -8.5), new THREE.Vector3(0, 1.15, -12.7))
      }, 500)
      if (i === 2)
        setTimeout(() => {
          nikT = performance.now()
          emit('nikolaus')
        }, 1600)
    }

    // Antippen / Halten
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const pick = (e, objs) => {
      const r = renderer.domElement.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      return ray.intersectObjects(objs, true)[0]
    }
    const onDown = (e) => {
      if (camT < 1) return
      if (stage === 0) {
        const hits = stars.filter((s) => !s.found).map((s) => s.hit)
        const h = pick(e, hits)
        if (h) {
          const s = stars.find((x) => x.hit === h.object)
          s.found = true
          s.t = performance.now()
          found += 1
          sparkAt(s.m.position)
          emit('star', found)
          if (found === 3) {
            stage = 1
            setTimeout(() => emit('quest-done'), 900)
          }
        } else emit('miss')
      } else if (stage === 1) {
        if (pick(e, [d1.door])) {
          stage = 2
          openDoor(0)
        } else emit('hint')
      } else if (stage === 2) {
        if (pick(e, [d2.door])) {
          knocks += 1
          knockShake = 1
          emit('knock', knocks)
          if (knocks >= 3) {
            stage = 3
            setTimeout(() => openDoor(1), 450)
          }
        } else emit('hint')
      } else if (stage === 3) {
        if (pick(e, [d3.door])) {
          holding = true
          emit('hold-start')
        } else emit('hint')
      }
    }
    const onUp = () => {
      if (holding) emit('hold-end')
      holding = false
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    const clock = new THREE.Clock()
    let tm = 0
    let raf
    let lastHoldEmit = 0
    const loop = () => {
      const dt = Math.min(0.05, clock.getDelta())
      const f = dt * 60
      tm += dt
      const now = performance.now()

      // Kamera
      if (camT < 1) {
        camT = Math.min(1, camT + dt / 1.4)
        const e = ease(camT)
        camera.position.lerpVectors(camFrom, camTo, e)
        look.lerpVectors(lookFrom, lookTo, e)
        camera.position.y += Math.sin(camT * Math.PI * 3) * 0.04 // leichtes Gehen
      } else if (stage === 0) {
        camera.position.x = Math.sin(tm * 0.4) * 0.35
      }
      camera.lookAt(look)

      // Sterne
      stars.forEach((s, i) => {
        if (!s.found) {
          s.m.rotation.y = tm * 1.5 + i
          s.m.position.y = s.home.y + Math.sin(tm * 2 + i) * 0.06
          s.m.scale.setScalar(1 + Math.sin(tm * 4 + i) * 0.08)
        } else {
          const k = ease((now - s.t) / 900)
          const lamp = new THREE.Vector3(-0.25 + (stars.indexOf(s) % 3) * 0, 0, 0)
          lamp.set(-0.25 + [0, 1, 2][found > 0 ? stars.filter((x) => x.found).indexOf(s) : 0] * 0.25, 2.38, 0.2)
          s.m.position.lerpVectors(s.home, lamp, k)
          s.m.rotation.y = tm * 8
          s.m.scale.setScalar(Math.max(0.001, 1 - k * 0.7))
          if (k >= 1) s.m.visible = false
        }
      })
      lockLamps.forEach((m, i) => {
        const on = i < stars.filter((s) => s.found && now - s.t > 900).length
        m.emissive.set(on ? '#ffd27a' : '#000')
        m.emissiveIntensity = on ? 2.5 + Math.sin(tm * 6) * 0.5 : 0
      })

      // Türen
      ;[d1, d2, d3].forEach((d, i) => {
        if (opened[i] >= 0) {
          const k = ease((now - opened[i]) / 1100)
          d.hinge.rotation.y = (i === 2 ? 0.35 : 0) + k * (1.75 - (i === 2 ? 0.35 : 0))
        }
      })
      if (stage === 1) d1.hinge.rotation.y = Math.sin(tm * 5) * 0.015
      if (knockShake > 0) {
        knockShake *= Math.pow(0.85, f)
        d2.hinge.rotation.y = Math.sin(tm * 60) * 0.03 * knockShake
      }
      if (stage === 3 && opened[2] < 0) {
        hold = holding ? Math.min(1, hold + dt / 1.3) : Math.max(0, hold - dt * 1.5)
        d3.hinge.rotation.y = hold * 0.35 + (holding ? Math.sin(tm * 40) * 0.01 : 0)
        if (now - lastHoldEmit > 80) {
          lastHoldEmit = now
          emit('hold', hold)
        }
        if (hold >= 1) {
          holding = false
          stage = 4
          openDoor(2)
        }
      }

      // Nikolaus-Auftritt
      if (nikT >= 0) {
        const t = (now - nikT) / 1000
        const s = t < 0.8 ? ease(t / 0.8) * 1.08 : 1 + Math.max(0, 0.08 - (t - 0.8) * 0.2)
        nik.group.scale.setScalar(Math.max(0.001, s))
        nik.group.position.y = t < 0.8 ? (1 - ease(t / 0.8)) * 1.5 : Math.abs(Math.sin(t * 2.2)) * 0.04
        nik.group.rotation.y = Math.sin(t * 0.8) * 0.15
        nik.arms[1].rotation.z = 2.4 + Math.sin(t * 7) * 0.45 // winken
        nik.arms[0].rotation.z = -0.35
        if (t > 0.1 && sparkT < 0) sparkAt(new THREE.Vector3(0, 1.2, -12.5))
        giftBoxes.forEach((g, i) => {
          const gt = (t - 1.4 - i * 0.22) / 0.8
          if (gt > 0) {
            g.b.visible = true
            const k = Math.min(1, gt)
            const from = new THREE.Vector3(0.95, 1.0, -12.8)
            g.b.position.lerpVectors(from, g.target, k)
            g.b.position.y += Math.sin(k * Math.PI) * 1.2
            g.b.rotation.set(k * 6, k * 4, 0)
            if (k >= 1) g.b.rotation.set(0, i, 0)
          }
        })
        if (t > 4.6 && !doneSent) {
          doneSent = true
          emit('reveal-done')
        }
      }

      // Funken
      if (sparkT >= 0) {
        sparkT += dt
        spMat.opacity = Math.max(0, 1 - sparkT / 1.4)
        for (let i = 0; i < SP * 3; i += 3) {
          spPos[i] += spVel[i] * f
          spPos[i + 1] += spVel[i + 1] * f
          spPos[i + 2] += spVel[i + 2] * f
          spVel[i + 1] -= 0.0015 * f
        }
        spGeo.attributes.position.needsUpdate = true
        if (sparkT > 1.4) sparkT = -1
      }

      // Lichter, Feuer, Schnee
      lights.forEach((m, i) => (m.emissiveIntensity = 1.4 + Math.sin(tm * 3 + i * 1.3) * 0.8))
      outsideLights.forEach((m, i) => (m.emissiveIntensity = 2.6 + Math.sin(tm * 7 + i) * 0.3))
      fireLight.intensity = 3.5 + Math.sin(tm * 13) * 0.6 + Math.sin(tm * 7.3) * 0.5
      flame.scale.set(1 + Math.sin(tm * 11) * 0.1, 1 + Math.sin(tm * 9) * 0.2, 1)
      for (let i = 0; i < SN; i++) {
        const k = i * 3
        snPos[k + 1] -= (0.01 + (i % 5) * 0.002) * f
        snPos[k] += Math.sin(tm + i) * 0.003 * f
        if (snPos[k + 1] < 0) snPos[k + 1] = 7
      }
      snGeo.attributes.position.needsUpdate = true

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
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      renderer.dispose()
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={host} className="h-full w-full touch-none select-none" />
}
