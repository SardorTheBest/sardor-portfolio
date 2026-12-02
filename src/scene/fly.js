import * as THREE from 'three'
import { CONFIG } from '../config'
import { lowEnd, coarse } from '../lib/env'

/*
  Hero-сцена: имя из частиц рассыпается, и камера летит сквозь туннель рамок мимо «газетных вырезок» проектов.
  Прогресс (0..1) приходит снаружи из ScrollTrigger, внутри он сглаживается инерцией.
*/

const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const easeOut = (t) => 1 - Math.pow(1 - t, 3)

const VERT = /* glsl */ `
  uniform float uDis, uTime, uSize, uPR;
  attribute vec3 aRand;
  attribute float aSeed;
  varying float vA;
  void main() {
    float e = uDis * uDis * (3.0 - 2.0 * uDis);
    vec3 p = position;
    p += aRand * vec3(1.2, 0.9, 0.6) * e * (0.4 + aSeed);
    p.y -= e * 0.35 * aSeed;
    float w = 1.0 + e * 6.0;
    p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.006 * w;
    p.y += cos(uTime * 0.5 + aSeed * 31.0) * 0.006 * w;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPR * (1.0 + aSeed * 0.8) * (1.0 - e * 0.45) * (9.0 / -mv.z);
    vA = 1.0 - e * 0.5;
  }
`
const FRAG = /* glsl */ `
  precision mediump float;
  uniform vec3 uColor;
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    gl_FragColor = vec4(uColor, vA);
    #include <colorspace_fragment>
  }
`

function wrapText(g, text, x, y, maxW, lh) {
  const words = text.split(' ')
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (g.measureText(test).width > maxW && line) { g.fillText(line, x, y); line = w; y += lh } else line = test
  }
  g.fillText(line, x, y)
  return y + lh
}

// «Газетная вырезка» проекта: канвас-текстура.
function makeClip(s) {
  const P = CONFIG.palette
  const W = 900, H = 1125
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const g = cv.getContext('2d')
  g.fillStyle = P.paper2; g.fillRect(0, 0, W, H)
  for (let k = 0; k < 2600; k++) {
    g.fillStyle = `rgba(21,20,15,${Math.random() * 0.07})`
    g.fillRect(Math.random() * W, Math.random() * H, 2, 2)
  }
  g.strokeStyle = P.ink; g.lineWidth = 7; g.strokeRect(22, 22, W - 44, H - 44)
  g.lineWidth = 2; g.strokeRect(40, 40, W - 80, H - 80)
  // растр
  g.fillStyle = P.ink
  for (let y = 700; y < H - 60; y += 20) {
    for (let x = 60; x < W - 60; x += 20) {
      const r = 8.5 * Math.pow(((x - 60) / (W - 120)) * ((y - 700) / (H - 760)), 1.4)
      if (r > 0.6) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
    }
  }
  g.textBaseline = 'alphabetic'
  g.fillStyle = P.ink
  g.font = '500 30px "IBM Plex Mono", monospace'
  g.fillText(s.tag.toUpperCase(), 72, 110)
  g.fillStyle = P.accent
  g.font = '900 400px "Playfair Display", serif'
  g.fillText(s.num, 58, 500)
  g.fillStyle = P.ink
  g.font = '900 84px "Playfair Display", serif'
  const endY = wrapText(g, s.title, 72, 600, W - 144, 94)
  g.font = 'italic 700 36px "Playfair Display", serif'
  g.fillStyle = P.ink
  wrapText(g, s.line, 72, endY + 10, W - 144, 46)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

async function sampleName(lines, target) {
  try { await document.fonts.load('900 200px "Playfair Display"') } catch { /* шрифт-запасной */ }
  const W = 1400, base = 330
  const c = document.createElement('canvas')
  const g = c.getContext('2d', { willReadFrequently: true })
  g.font = `900 ${base}px "Playfair Display", serif`
  const maxW = Math.max(...lines.map((l) => g.measureText(l).width))
  const fs = Math.min(base, (base * (W - 120)) / maxW)
  const lh = fs * 1.02
  const H = Math.ceil(lh * lines.length + fs * 0.3)
  c.width = W; c.height = H
  g.font = `900 ${fs}px "Playfair Display", serif`
  g.textAlign = 'center'; g.fillStyle = '#000'
  lines.forEach((l, i) => g.fillText(l, W / 2, fs * 0.86 + i * lh))
  const { data } = g.getImageData(0, 0, W, H)
  const hits = []
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 128) hits.push(x, y)
  const total = hits.length / 2
  const keep = Math.min(1, target / total)
  const pos = [], rnd = [], seed = []
  for (let i = 0; i < total; i++) {
    if (Math.random() > keep) continue
    pos.push((hits[i * 2] - W / 2) / W, -(hits[i * 2 + 1] - H / 2) / W, 0)
    rnd.push(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1)
    seed.push(Math.random())
  }
  return { pos: new Float32Array(pos), rnd: new Float32Array(rnd), seed: new Float32Array(seed) }
}

export function createFly(canvas, { onStation, onFail }) {
  const P = CONFIG.palette
  const F = CONFIG.fly
  const small = window.innerWidth < 760 || coarse
  const tierKey = lowEnd ? 'low' : small ? 'mobile' : 'high'

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: tierKey === 'high', powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tierKey === 'low' ? 1.25 : small ? 1.75 : 2))
  renderer.setClearColor(P.paper)
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail?.() })

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(P.paper, 8, 38)
  const camera = new THREE.PerspectiveCamera(F.fov, 1, 0.1, 120)

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 9), new THREE.Vector3(0, 0, 2), new THREE.Vector3(0.8, 0.2, -8),
    new THREE.Vector3(-0.8, -0.2, -22), new THREE.Vector3(0.8, 0.3, -36),
    new THREE.Vector3(-0.6, 0, -50), new THREE.Vector3(0, 0, -64),
  ])

  // Рамки-туннель с закруткой.
  const ringGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-1, -1, 0), new THREE.Vector3(1, -1, 0), new THREE.Vector3(1, 1, 0), new THREE.Vector3(-1, 1, 0),
  ])
  const rings = []
  for (let i = 0; i < F.rings.count; i++) {
    const t = 0.04 + (i / F.rings.count) * 0.96
    const acc = i % 5 === 0
    const line = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial({ color: acc ? P.accent : P.ink, transparent: true, opacity: acc ? 0.95 : 0.5 }))
    line.scale.set(F.rings.w / 2, F.rings.h / 2, 1)
    const pivot = new THREE.Object3D()
    const p = curve.getPointAt(t)
    pivot.position.copy(p)
    pivot.lookAt(p.clone().sub(curve.getTangentAt(t)))
    pivot.rotateZ(i * F.rings.twist)
    pivot.add(line)
    scene.add(pivot)
    rings.push(line)
  }

  // Пыль.
  const dustN = tierKey === 'low' ? Math.floor(F.dust / 2) : F.dust
  const dustPos = new Float32Array(dustN * 3)
  for (let i = 0; i < dustN; i++) {
    const p = curve.getPointAt(Math.random())
    const a = Math.random() * 6.283, r = 1.4 + Math.random() * 4.5
    dustPos[i * 3] = p.x + Math.cos(a) * r
    dustPos[i * 3 + 1] = p.y + Math.sin(a) * r * 0.7
    dustPos[i * 3 + 2] = p.z + (Math.random() - 0.5) * 2
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: P.ink, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false })))

  // Частицы имени.
  const uniforms = {
    uDis: { value: 1 }, uTime: { value: 0 }, uSize: { value: 2.4 }, uPR: { value: renderer.getPixelRatio() },
    uColor: { value: new THREE.Color(P.ink) },
  }
  const nameMat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false })
  let nameMesh = null
  let nameToken = 0
  let nameScale = 9

  async function setName(lines) {
    const token = ++nameToken
    const data = await sampleName(lines, F.particles[tierKey])
    if (token !== nameToken || disposed) return
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(data.pos, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(data.rnd, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(data.seed, 1))
    if (nameMesh) { scene.remove(nameMesh); nameMesh.geometry.dispose() }
    nameMesh = new THREE.Points(geo, nameMat)
    nameMesh.frustumCulled = false
    nameMesh.scale.setScalar(nameScale)
    scene.add(nameMesh)
  }

  // Вырезки проектов.
  const clipGeo = new THREE.PlaneGeometry(1, 1.25)
  let clips = []
  function setStations(list) {
    clips.forEach((c) => { scene.remove(c); c.material.map.dispose(); c.material.dispose() })
    clips = list.map((s, i) => {
      const [a, z] = F.stationsRange
      const n = list.length
      const t = n > 1 ? a + ((z - a) * i) / (n - 1) : (a + z) / 2
      const mat = new THREE.MeshBasicMaterial({ map: makeClip(s), transparent: true, depthWrite: false })
      const m = new THREE.Mesh(clipGeo, mat)
      const p = curve.getPointAt(t)
      m.position.copy(p)
      m.lookAt(p.clone().sub(curve.getTangentAt(t)))
      m.rotateZ((i % 2 ? 1 : -1) * 0.06)
      m.userData.t = t
      m.userData.half = n > 1 ? (((z - a) / (n - 1)) / 2) * 0.95 : 0.1
      m.scale.set(clipW, clipW, 1)
      scene.add(m)
      return m
    })
  }

  let clipW = 3
  function resize() {
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const tan = Math.tan(THREE.MathUtils.degToRad(F.fov / 2))
    nameScale = Math.min(2 * 9 * tan * camera.aspect * 0.9, 9.5)
    nameMesh?.scale.setScalar(nameScale)
    clipW = Math.min(4.2, 2 * 7 * tan * camera.aspect * 0.8)
    clips.forEach((c) => c.scale.set(clipW, clipW, 1))
    const rx = camera.aspect < 1 ? 0.55 : 1
    rings.forEach((r) => r.scale.set((F.rings.w / 2) * rx, F.rings.h / 2, 1))
    uniforms.uSize.value = w < 760 ? F.pointSize.mobile : F.pointSize.desktop
    uniforms.uPR.value = renderer.getPixelRatio()
  }

  let mx = 0, my = 0
  const onPointer = (e) => { mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2 }
  if (!coarse) window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('resize', resize)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  let target = 0, cur = 0, introStart = 0, last = performance.now(), raf = 0, running = false, disposed = false, activeIdx = -1
  let sx = 0, sy = 0
  const look = new THREE.Vector3()

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!introStart) introStart = now
    const intro = clamp((now - introStart) / (F.introSeconds * 1000), 0, 1)
    cur += (target - cur) * (1 - Math.pow(1 - F.inertia, dt * 60))

    uniforms.uTime.value = now / 1000
    uniforms.uDis.value = Math.max(smooth(0, F.disperseEnd, cur), 1 - easeOut(intro))
    if (nameMesh) nameMesh.visible = cur < 0.5

    const t = clamp(cur * F.pathEnd, 0, 1)
    sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06
    const p = curve.getPointAt(t)
    camera.position.set(p.x + sx * F.parallax, p.y - sy * F.parallax * 0.6, p.z)
    look.copy(p).addScaledVector(curve.getTangentAt(t), 3)
    camera.lookAt(look)
    camera.rotateZ(Math.sin(t * 14) * 0.025)

    let idx = -1
    for (let i = 0; i < clips.length; i++) {
      const c = clips[i]
      const d = camera.position.distanceTo(c.position)
      c.material.opacity = smooth(1.2, 4.5, d) * (1 - smooth(9, 15, d))
      if (Math.abs(t - c.userData.t) < c.userData.half) idx = i
    }
    if (idx !== activeIdx) { activeIdx = idx; onStation?.(idx) }
    renderer.render(scene, camera)
  }

  resize()
  return {
    setProgress(v) { target = clamp(v, 0, 1) },
    setName,
    setStations,
    start() { if (running || disposed) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame) },
    stop() { running = false; cancelAnimationFrame(raf) },
    dispose() {
      disposed = true; running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      ro.disconnect()
      scene.traverse((o) => { o.geometry?.dispose?.(); if (o.material) { o.material.map?.dispose?.(); o.material.dispose?.() } })
      renderer.dispose()
    },
  }
}
