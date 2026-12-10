import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js'

/**
 * 3D-Glückskeks: glänzender Schlauchbeutel (aufblähen / platzen), Keks (knacken), Zettel (rausgleiten).
 * Steuerung über apiRef: setPressure(0..1), pop(dirX), crack(), reset()
 */

const BAG_W = 3.3
const BAG_H = 1.65
const NU = 44
const NV = 22
const SEAL = 0.075
const CR = { x: 0.35, y: 0.8, z: 0 }

// ───────────── Texturen ─────────────
function zigzagCut(g, w, h) {
  g.save()
  g.globalCompositeOperation = 'destination-out'
  const t = 14
  const n = 22
  for (const side of [0, 1]) {
    g.beginPath()
    const x0 = side ? w : 0
    const dir = side ? -1 : 1
    g.moveTo(x0, 0)
    for (let i = 0; i <= n; i++) g.lineTo(x0 + dir * (i % 2 ? t : 0), (h * i) / n)
    g.lineTo(x0, h)
    g.closePath()
    g.fill()
  }
  g.restore()
}

function drawSeals(g, w, h) {
  const sw = w * SEAL
  for (const x of [0, w - sw]) {
    const gr = g.createLinearGradient(x, 0, x + sw, 0)
    gr.addColorStop(0, '#9e0d12')
    gr.addColorStop(0.5, '#d81e1e')
    gr.addColorStop(1, '#a3121a')
    g.fillStyle = gr
    g.fillRect(x, 0, sw, h)
    // Crimp-Rillen
    g.strokeStyle = 'rgba(255,255,255,0.18)'
    g.lineWidth = 2
    for (let k = 6; k < sw; k += 9) {
      g.beginPath()
      g.moveTo(x + k, 0)
      g.lineTo(x + k, h)
      g.stroke()
    }
  }
}

function pagoda(g, cx, base, s) {
  g.save()
  g.translate(cx, base)
  g.scale(s, s)
  g.fillStyle = '#b3141b'
  g.strokeStyle = '#5a0d0a'
  g.lineWidth = 2.5
  const tier = (y, w, hgt) => {
    g.beginPath()
    g.moveTo(-w / 2 - 14, y)
    g.quadraticCurveTo(-w / 2, y - 4, -w / 2 + 6, y - hgt)
    g.lineTo(w / 2 - 6, y - hgt)
    g.quadraticCurveTo(w / 2, y - 4, w / 2 + 14, y)
    g.closePath()
    g.fill()
    g.stroke()
    g.fillStyle = '#7a0f0f'
    g.fillRect(-w / 2 + 12, y, w - 24, 18)
    g.fillStyle = '#ffd56a'
    for (let i = -1; i <= 1; i++) g.fillRect(i * (w / 4) - 4, y + 4, 8, 11)
    g.fillStyle = '#b3141b'
  }
  tier(-18, 120, 22)
  tier(-58, 96, 20)
  tier(-96, 72, 18)
  g.beginPath()
  g.moveTo(0, -150)
  g.lineTo(-14, -114)
  g.lineTo(14, -114)
  g.closePath()
  g.fill()
  g.stroke()
  g.fillStyle = '#5a0d0a'
  g.fillRect(-46, 0, 92, 6)
  g.restore()
}

function frontTexture() {
  const w = 1024
  const h = 512
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  const bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#ffd75e')
  bg.addColorStop(0.5, '#f6b92b')
  bg.addColorStop(1, '#e69a12')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  // feines Muster
  g.strokeStyle = 'rgba(160,60,0,0.10)'
  g.lineWidth = 2
  for (let y = 70; y < h - 60; y += 26) {
    for (let x = 90; x < w - 90; x += 26) {
      g.beginPath()
      g.arc(x + ((y / 26) % 2) * 13, y, 6, Math.PI, 2 * Math.PI)
      g.stroke()
    }
  }
  // rote Bänder oben/unten
  for (const y of [0, h - 46]) {
    const gr = g.createLinearGradient(0, y, 0, y + 46)
    gr.addColorStop(0, '#c4161c')
    gr.addColorStop(1, '#9e0d12')
    g.fillStyle = gr
    g.fillRect(0, y, w, 46)
    g.fillStyle = '#ffd56a'
    g.fillRect(0, y === 0 ? 46 : y - 5, w, 5)
    // Zickzack-Ornament
    g.strokeStyle = '#ffd56a'
    g.lineWidth = 3
    g.beginPath()
    for (let x = 0; x <= w; x += 20) g.lineTo(x, y + 23 + (x % 40 ? -9 : 9))
    g.stroke()
  }
  drawSeals(g, w, h)
  // Emblem links
  g.save()
  g.beginPath()
  g.arc(250, 262, 112, 0, Math.PI * 2)
  g.fillStyle = 'rgba(255,240,190,0.55)'
  g.fill()
  g.lineWidth = 6
  g.strokeStyle = '#b3141b'
  g.stroke()
  g.lineWidth = 2
  g.beginPath()
  g.arc(250, 262, 100, 0, Math.PI * 2)
  g.stroke()
  g.restore()
  pagoda(g, 250, 330, 1)
  // Schrift rechts
  g.fillStyle = '#5a0d0a'
  g.textAlign = 'center'
  g.font = '900 50px Georgia, "Times New Roman", serif'
  g.fillText('FORTUNE', 785, 215)
  g.fillText('COOKIE', 785, 274)
  g.fillStyle = '#b3141b'
  g.fillRect(675, 300, 220, 4)
  g.font = 'italic 700 40px Georgia, serif'
  g.fillStyle = '#5a0d0a'
  g.fillText('• Glückskeks •', 785, 350)
  // Sichtfenster in der Mitte (halbtransparent)
  g.save()
  g.globalCompositeOperation = 'destination-out'
  g.beginPath()
  g.ellipse(505, 262, 118, 150, 0, 0, Math.PI * 2)
  g.fillStyle = 'rgba(0,0,0,0.62)'
  g.fill()
  g.restore()
  g.beginPath()
  g.ellipse(505, 262, 118, 150, 0, 0, Math.PI * 2)
  g.lineWidth = 7
  g.strokeStyle = '#b3141b'
  g.stroke()
  zigzagCut(g, w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function backTexture() {
  const w = 512
  const h = 256
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.fillStyle = '#f3ae22'
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(179,20,27,0.85)'
  for (let y = 30; y < h - 20; y += 22) for (let x = 50; x < w - 40; x += 22) {
    g.beginPath()
    g.moveTo(x, y - 5)
    g.lineTo(x + 5, y)
    g.lineTo(x, y + 5)
    g.lineTo(x - 5, y)
    g.fill()
  }
  g.fillStyle = '#b3141b'
  g.fillRect(0, 0, w, 22)
  g.fillRect(0, h - 22, w, 22)
  drawSeals(g, w, h)
  zigzagCut(g, w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function noiseTexture() {
  const s = 256
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const g = c.getContext('2d')
  const img = g.createImageData(s, s)
  for (let i = 0; i < s * s; i++) {
    const v = 120 + Math.random() * 90 + (Math.random() < 0.03 ? -80 : 0)
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 3)
  return t
}

function drawPaper(c, text) {
  const W = c.width
  const H = c.height
  const g = c.getContext('2d')
  g.clearRect(0, 0, W, H)
  g.fillStyle = '#fffdf6'
  g.fillRect(0, 0, W, H)
  g.fillStyle = 'rgba(120,90,40,0.05)'
  for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2)
  g.fillStyle = '#c4161c'
  g.fillRect(0, 10, W, 7)
  g.fillStyle = '#2c4aa8'
  g.fillRect(0, H - 17, W, 7)
  g.fillStyle = '#24100a'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  // Text in max. 2 Zeilen einpassen
  const words = String(text || '').split(' ')
  let size = 52
  let lines = []
  while (size > 18) {
    g.font = `italic 700 ${size}px Georgia, serif`
    lines = []
    let line = ''
    for (const w of words) {
      const test = line ? line + ' ' + w : w
      if (g.measureText(test).width > W - 70 && line) {
        lines.push(line)
        line = w
      } else line = test
    }
    if (line) lines.push(line)
    if (lines.length <= 2 && lines.every((l) => g.measureText(l).width <= W - 70)) break
    size -= 2
  }
  const lh = size * 1.18
  const y0 = H / 2 - ((lines.length - 1) * lh) / 2
  lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh))
}

function paperTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 200
  drawPaper(c, '')
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  t.userData = { canvas: c }
  return t
}

// ───────────── Geometrien ─────────────
function profile(u, v) {
  const uu = Math.min(1, Math.max(0, (u - SEAL) / (1 - 2 * SEAL)))
  return Math.pow(Math.sin(Math.PI * uu), 0.5) * Math.pow(Math.sin(Math.PI * v), 0.62)
}

function makeBagHalf(u0, u1, side) {
  const nu = NU / 2
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array((nu + 1) * (NV + 1) * 3)
  const uv = new Float32Array((nu + 1) * (NV + 1) * 2)
  const base = []
  let p = 0
  let q = 0
  for (let j = 0; j <= NV; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = u0 + ((u1 - u0) * i) / nu
      const v = j / NV
      base.push([u, v])
      pos[p++] = (u - 0.5) * BAG_W
      pos[p++] = (v - 0.5) * BAG_H
      pos[p++] = 0
      uv[q++] = side > 0 ? u : 1 - u
      uv[q++] = v
    }
  }
  const idx = []
  for (let j = 0; j < NV; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i
      const b = a + 1
      const c = a + nu + 1
      const d = c + 1
      if (side > 0) idx.push(a, b, d, a, d, c)
      else idx.push(a, d, b, a, c, d)
    }
  }
  geo.setIndex(idx)
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geo.userData = { base, side }
  return geo
}

function inflate(geo, amount, t, wobble) {
  const { base, side } = geo.userData
  const pos = geo.attributes.position.array
  for (let k = 0; k < base.length; k++) {
    const [u, v] = base[k]
    const pr = profile(u, v)
    // weiche Kissen-Falten an den Siegelnähten
    const edge = 1 - pr
    const wrinkle = Math.sin(v * 38 + u * 7) * 0.018 * edge * (u < 0.2 || u > 0.8 ? 1 : 0.3)
    const jitter = wobble ? Math.sin(t * 61 + k * 1.7) * wobble * pr : 0
    const pull = 0.055 * amount * pr
    pos[k * 3] = (u - 0.5) * BAG_W * (1 - pull * 0.35)
    pos[k * 3 + 1] = (v - 0.5) * BAG_H * (1 - pull)
    pos[k * 3 + 2] = side * (amount * pr + wrinkle + jitter)
  }
  geo.attributes.position.needsUpdate = true
  geo.computeVertexNormals()
}

function cookieFn(half) {
  return (u, v, target) => {
    const x = 2 * u - 1
    const y = half < 0 ? -v : v // Hälfte: y in [-1,0] bzw. [0,1]
    const X = x * Math.sqrt(Math.max(0, 1 - (y * y) / 2))
    const Y = y * Math.sqrt(Math.max(0, 1 - (x * x) / 2))
    // Kreisscheibe in der Mitte gefaltet: Falz unten, runder Rand oben, zwei Lagen
    const up = Math.abs(X)
    const sg = X < 0 ? -1 : 1
    const L = Math.sqrt(Math.max(0.0001, 1 - Y * Y))
    const k = Math.min(1, up / L)
    const puff = 0.3 * Math.pow(Math.sin(Math.PI * k), 0.8) * (1 - 0.35 * Y * Y)
    const splay = 0.5 * Y * Y * Math.pow(k, 0.7)
    const w = sg * (puff + splay + 0.012)
    // Falz in der Mitte nach oben gedrückt → Spitzen nach unten
    const R = 0.9
    const th = Y * 0.92
    const rr = R + up * 0.8
    target.set(rr * Math.sin(th), rr * Math.cos(th) - R - 0.42, w)
  }
}

function makeCookieHalf(half, bump) {
  const geo = new ParametricGeometry(cookieFn(half), 48, 30)
  // Farben: Ränder dunkler gebacken, leichte Sprenkel
  const n = geo.attributes.position.count
  const col = new Float32Array(n * 3)
  const uv = geo.attributes.uv.array
  const light = new THREE.Color('#d9963c')
  const dark = new THREE.Color('#8a4512')
  const c = new THREE.Color()
  for (let i = 0; i < n; i++) {
    const x = 2 * uv[i * 2] - 1
    const y = uv[i * 2 + 1]
    const rr = Math.min(1, Math.hypot(x, y))
    const t = THREE.MathUtils.smoothstep(rr, 0.55, 1) * 0.85 + Math.random() * 0.08
    c.copy(light).lerp(dark, t)
    col[i * 3] = c.r
    col[i * 3 + 1] = c.g
    col[i * 3 + 2] = c.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.computeVertexNormals()
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0.05,
    clearcoat: 0.35,
    clearcoatRoughness: 0.45,
    sheen: 0.6,
    sheenColor: new THREE.Color('#ffcf7a'),
    bumpMap: bump,
    bumpScale: 0.025,
    side: THREE.DoubleSide,
  })
  return new THREE.Mesh(geo, mat)
}

// ───────────── Komponente ─────────────
export default function FortuneCookie3D({ apiRef, height = 380 }) {
  const wrapRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      return undefined
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.pointerEvents = 'none'
    wrap.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50)
    camera.position.set(0, 0.2, 5.7)
    camera.lookAt(0, 0, 0)

    const spot = new THREE.SpotLight('#ffd9a0', 60, 20, 0.5, 0.6)
    spot.position.set(1.5, 4, 4)
    scene.add(spot)
    const rim = new THREE.DirectionalLight('#ff8a5c', 1.6)
    rim.position.set(-3, 1, -3)
    scene.add(rim)
    scene.add(new THREE.AmbientLight('#ffe8cc', 0.35))

    const root = new THREE.Group()
    scene.add(root)

    // Beutel
    const fTex = frontTexture()
    const bTex = backTexture()
    const bagMatF = new THREE.MeshPhysicalMaterial({ map: fTex, transparent: true, roughness: 0.14, metalness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3, side: THREE.DoubleSide })
    const bagMatB = new THREE.MeshPhysicalMaterial({ map: bTex, alphaTest: 0.5, roughness: 0.16, metalness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2, side: THREE.DoubleSide })
    const halves = [-1, 1].map((s) => {
      const g = new THREE.Group()
      const u0 = s < 0 ? 0 : 0.5
      const u1 = s < 0 ? 0.5 : 1
      const front = new THREE.Mesh(makeBagHalf(u0, u1, 1), bagMatF.clone())
      const back = new THREE.Mesh(makeBagHalf(u0, u1, -1), bagMatB.clone())
      front.renderOrder = 2
      g.add(back, front)
      g.userData = { s, front, back, v: new THREE.Vector3(), w: new THREE.Vector3() }
      root.add(g)
      return g
    })

    // Keks
    const bump = noiseTexture()
    const cookie = new THREE.Group()
    const cA = makeCookieHalf(-1, bump)
    const cB = makeCookieHalf(1, bump)
    const pivA = new THREE.Group()
    const pivB = new THREE.Group()
    pivA.add(cA)
    pivB.add(cB)
    cookie.add(pivA, pivB)
    // Zettel
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.49), new THREE.MeshStandardMaterial({ map: paperTexture(), roughness: 0.85, side: THREE.DoubleSide }))
    paper.visible = false
    root.add(paper)
    root.add(cookie)

    // Krümel + Funken
    const crumbGeo = new THREE.TetrahedronGeometry(0.035)
    const crumbMat = new THREE.MeshStandardMaterial({ color: '#c98a3a', roughness: 0.7 })
    const crumbs = Array.from({ length: 46 }, () => {
      const m = new THREE.Mesh(crumbGeo, crumbMat)
      m.visible = false
      m.userData.v = new THREE.Vector3()
      scene.add(m)
      return m
    })
    const SP = 140
    const spGeo = new THREE.BufferGeometry()
    const spPos = new Float32Array(SP * 3)
    const spVel = new Float32Array(SP * 3)
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3))
    const spMat = new THREE.PointsMaterial({ color: '#ffd77a', size: 0.07, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    const sparks = new THREE.Points(spGeo, spMat)
    scene.add(sparks)
    let sparkLife = 0

    const burst = (origin, speed) => {
      for (let i = 0; i < SP; i++) {
        spPos[i * 3] = origin.x
        spPos[i * 3 + 1] = origin.y
        spPos[i * 3 + 2] = origin.z
        const d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.2).normalize().multiplyScalar(speed * (0.4 + Math.random()))
        spVel[i * 3] = d.x
        spVel[i * 3 + 1] = d.y
        spVel[i * 3 + 2] = d.z
      }
      spGeo.attributes.position.needsUpdate = true
      sparkLife = 1
    }

    const st = { phase: 'bag', pressure: 0, inflate: 0.42, tPop: 0, tCrack: 0, popDir: 1 }

    const reset = () => {
      st.phase = 'bag'
      st.pressure = 0
      halves.forEach((g) => {
        g.position.set(0, 0, 0)
        g.rotation.set(0, 0, 0)
        g.visible = true
        g.userData.front.material.opacity = 1
        g.userData.back.material.opacity = 1
        g.userData.back.material.transparent = false
      })
      pivA.position.set(0, 0, 0)
      pivA.rotation.set(0, 0, 0)
      pivB.position.set(0, 0, 0)
      pivB.rotation.set(0, 0, 0)
      cookie.position.set(0, 0.08, 0)
      cookie.rotation.set(CR.x, CR.y, CR.z)
      cookie.scale.setScalar(0.66)
      paper.visible = false
      paper.position.set(0, 0, 0)
      paper.rotation.set(0, 0, 0)
      paper.scale.set(0.05, 1, 1)
      crumbs.forEach((m) => (m.visible = false))
    }
    reset()

    apiRef.current = {
      setPressure: (p) => {
        st.pressure = p
      },
      pop: (dir = 1) => {
        if (st.phase !== 'bag') return
        st.phase = 'popping'
        st.tPop = 0
        st.popDir = dir
        halves.forEach((g) => {
          const s = g.userData.s
          g.userData.v.set(s * (3.2 + Math.random()), 1.2 + Math.random() * 1.2, 1.4 + Math.random())
          g.userData.w.set((Math.random() - 0.5) * 6, s * 4, s * (3 + Math.random() * 3))
          g.userData.back.material.transparent = true
        })
        burst(new THREE.Vector3(0, 0, 0.4), 3.2)
      },
      crack: () => {
        if (st.phase !== 'cookie') return
        st.phase = 'cracking'
        st.tCrack = 0
        crumbs.forEach((m) => {
          m.visible = true
          m.position.set((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.2)
          m.userData.v.set((Math.random() - 0.5) * 3, Math.random() * 2.5 + 0.5, Math.random() * 2)
          m.rotation.set(Math.random() * 6, Math.random() * 6, 0)
        })
        burst(new THREE.Vector3(0, 0, 0.3), 2)
      },
      reset,
      setPaper: (text) => {
        const tex = paper.material.map
        drawPaper(tex.userData.canvas, text)
        tex.needsUpdate = true
      },
    }

    const resize = () => {
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      renderer.setSize(w, h, false)
      renderer.domElement.style.width = w + 'px'
      renderer.domElement.style.height = h + 'px'
      camera.aspect = w / h
      camera.fov = w / h < 0.95 ? 40 : 34
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    const clock = new THREE.Clock()
    let raf = 0
    const g = 9.81 * 0.6
    const loop = () => {
      const dt = Math.min(0.05, clock.getDelta())
      const t = clock.elapsedTime

      if (st.phase === 'bag') {
        const target = 0.42 + st.pressure * 0.3
        st.inflate += (target - st.inflate) * Math.min(1, dt * 10)
        const wob = st.pressure > 0.05 ? 0.004 + st.pressure * 0.02 : 0
        halves.forEach((hg) => {
          inflate(hg.userData.front.geometry, st.inflate, t, wob)
          inflate(hg.userData.back.geometry, st.inflate, t, wob)
        })
        root.rotation.y = Math.sin(t * 0.7) * 0.28 * (1 - st.pressure)
        root.rotation.x = -0.12 + Math.sin(t * 0.9) * 0.05
        root.position.y = Math.sin(t * 1.3) * 0.05
        const sh = st.pressure * 0.03
        root.position.x = sh ? Math.sin(t * 73) * sh : 0
        root.scale.setScalar(1 + st.pressure * 0.06)
      } else {
        root.rotation.y *= 0.95
        root.rotation.x += (-0.08 - root.rotation.x) * 0.05
        root.position.x *= 0.9
        root.position.y += (Math.sin(t * 1.1) * 0.04 - root.position.y) * 0.05
        root.scale.setScalar(root.scale.x + (1 - root.scale.x) * 0.1)
      }

      if (st.phase === 'popping' || st.phase === 'cookie' || st.phase === 'cracking' || st.phase === 'open') {
        st.tPop += dt
        halves.forEach((hg) => {
          if (!hg.visible) return
          const { v, w } = hg.userData
          v.y -= g * dt
          hg.position.addScaledVector(v, dt)
          hg.rotation.x += w.x * dt
          hg.rotation.y += w.y * dt
          hg.rotation.z += w.z * dt
          const o = Math.max(0, 1 - st.tPop / 0.9)
          hg.userData.front.material.opacity = o
          hg.userData.back.material.opacity = o
          if (o <= 0) hg.visible = false
        })
        // Keks kommt nach vorne
        const k = Math.min(1, st.tPop / 0.8)
        const e = 1 - Math.pow(1 - k, 3)
        cookie.scale.setScalar(0.66 + 0.64 * e)
        cookie.rotation.x = CR.x + (st.phase === 'cookie' ? Math.sin(t * 1.4) * 0.06 : 0)
        cookie.rotation.y = CR.y + Math.sin(t * 0.8) * 0.22 * (st.phase === 'cookie' ? 1 : 0.3)
        if (st.phase === 'popping' && st.tPop > 0.85) st.phase = 'cookie'
      }

      if (st.phase === 'cracking' || st.phase === 'open') {
        st.tCrack += dt
        const k = Math.min(1, st.tCrack / 0.55)
        const e = 1 - Math.pow(1 - k, 3)
        pivA.position.set(-0.5 * e, -0.06 * e, 0.08 * e)
        pivA.rotation.set(0.1 * e, -0.35 * e, 0.42 * e)
        pivB.position.set(0.5 * e, -0.06 * e, 0.08 * e)
        pivB.rotation.set(0.1 * e, 0.35 * e, -0.42 * e)
        // Zettel gleitet raus
        const kp = THREE.MathUtils.clamp((st.tCrack - 0.35) / 1.1, 0, 1)
        if (kp > 0) {
          paper.visible = true
          const ep = 1 - Math.pow(1 - kp, 3)
          paper.scale.set(0.05 + 0.95 * ep, 1, 1)
          paper.position.set(0, -0.05 - 0.25 * ep, 0.2 + 0.9 * ep)
          paper.rotation.set(-0.25 * ep, 0, -0.06 * ep)
        }
        if (st.tCrack > 1.6) st.phase = 'open'
        crumbs.forEach((m) => {
          if (!m.visible) return
          m.userData.v.y -= g * dt
          m.position.addScaledVector(m.userData.v, dt)
          m.rotation.x += dt * 5
          if (m.position.y < -3) m.visible = false
        })
      }

      if (sparkLife > 0) {
        sparkLife -= dt * 0.8
        for (let i = 0; i < SP; i++) {
          spVel[i * 3 + 1] -= dt * 1.5
          spPos[i * 3] += spVel[i * 3] * dt
          spPos[i * 3 + 1] += spVel[i * 3 + 1] * dt
          spPos[i * 3 + 2] += spVel[i * 3 + 2] * dt
        }
        spGeo.attributes.position.needsUpdate = true
        spMat.opacity = Math.max(0, sparkLife)
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      apiRef.current = null
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) {
          const ms = Array.isArray(o.material) ? o.material : [o.material]
          ms.forEach((m) => {
            if (m.map) m.map.dispose()
            m.dispose()
          })
        }
      })
      bump.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [apiRef])

  return <div ref={wrapRef} style={{ width: '100%', height }} />
}
