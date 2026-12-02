import { useEffect, useRef } from 'react'
import { CONFIG } from '../config'
import { reduced } from '../lib/env'

/*
  Жидкое раскрытие: под курсором (или пальцем) «капли» открывают второй слой («ПРОДУКТ») поверх первого («ИДЕЯ»).
  Капли хранятся списком, каждая тает за R.life мс. Отрисовка идёт только пока блок на экране.
*/
export default function Manifest({ d }) {
  const m = d.manifest
  const wrap = useRef(null)
  const cv = useRef(null)

  useEffect(() => {
    if (reduced) return
    const P = CONFIG.palette
    const R = CONFIG.reveal
    const canvas = cv.current
    const ctx = canvas.getContext('2d')
    const mk = () => document.createElement('canvas')
    const A = mk(), B = mk(), M = mk(), T = mk()
    const mg = M.getContext('2d'), tg = T.getContext('2d')
    let W = 0, H = 0, dpr = 1, raf = 0, visible = false, disposed = false
    let x = 0, y = 0, tx = 0, ty = 0, lastMove = -1e9
    const blobs = []

    // Мягкая «капля»-спрайт.
    const spr = mk(); spr.width = spr.height = 128
    const sg = spr.getContext('2d')
    const grad = sg.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(0.82, 'rgba(0,0,0,1)'); grad.addColorStop(1, 'rgba(0,0,0,0)')
    sg.fillStyle = grad; sg.beginPath(); sg.arc(64, 64, 64, 0, 7); sg.fill()

    function fit(g, text, maxW, maxH) {
      g.font = `900 ${maxH}px "Playfair Display", serif`
      const w = g.measureText(text).width
      return Math.min(maxH, (maxH * maxW) / w)
    }
    function layers() {
      const ga = A.getContext('2d'), gb = B.getContext('2d')
      ga.fillStyle = P.paper2; ga.fillRect(0, 0, W, H)
      for (let k = 0; k < W * H / 700; k++) { ga.fillStyle = `rgba(21,20,15,${Math.random() * 0.07})`; ga.fillRect(Math.random() * W, Math.random() * H, dpr * 1.5, dpr * 1.5) }
      const mono = `${14 * dpr}px "IBM Plex Mono", monospace`
      // слой A: контурное слово
      let fs = fit(ga, m.a, W * 0.86, H * 0.46)
      ga.font = `900 ${fs}px "Playfair Display", serif`; ga.textAlign = 'center'; ga.textBaseline = 'middle'
      ga.strokeStyle = P.ink; ga.lineWidth = Math.max(1.5, dpr * 1.6); ga.strokeText(m.a, W / 2, H * 0.44)
      ga.font = mono; ga.fillStyle = P.ink; ga.fillText(m.subA, W / 2, H * 0.44 + fs * 0.62)
      // слой B: закрашенное слово на акценте
      gb.fillStyle = P.accent; gb.fillRect(0, 0, W, H)
      fs = fit(gb, m.b, W * 0.86, H * 0.46)
      gb.font = `900 ${fs}px "Playfair Display", serif`; gb.textAlign = 'center'; gb.textBaseline = 'middle'
      gb.fillStyle = P.paper; gb.fillText(m.b, W / 2, H * 0.44)
      gb.font = mono; gb.fillText(m.subB, W / 2, H * 0.44 + fs * 0.62)
    }
    function size() {
      const r = wrap.current.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr))
      for (const c of [canvas, A, B, M, T]) { c.width = W; c.height = H }
      if (!x && !y) { x = tx = W / 2; y = ty = H / 2 }
      layers()
    }
    const point = (e) => {
      const r = wrap.current.getBoundingClientRect()
      tx = (e.clientX - r.left) * dpr; ty = (e.clientY - r.top) * dpr
      lastMove = performance.now()
    }

    function frame(now) {
      if (disposed || !visible) return
      raf = requestAnimationFrame(frame)
      if (R.wander && now - lastMove > 1800) {
        tx = W * (0.5 + 0.34 * Math.sin(now * 0.0007)); ty = H * (0.46 + 0.26 * Math.sin(now * 0.0011 + 1))
      }
      const px = x, py = y
      x += (tx - x) * 0.16; y += (ty - y) * 0.16
      const sp = Math.hypot(x - px, y - py)
      const base = Math.min(W, H) * R.radius
      const r = base * (0.7 + Math.min(sp / (28 * dpr), 1) * 0.7)
      const steps = Math.max(1, Math.ceil(sp / (r * 0.35)))
      for (let i = 1; i <= steps; i++) blobs.push({ x: px + ((x - px) * i) / steps, y: py + ((y - py) * i) / steps, r, t: now })
      while (blobs.length && now - blobs[0].t > R.life) blobs.shift()

      mg.clearRect(0, 0, W, H)
      for (const b of blobs) {
        const k = 1 - (now - b.t) / R.life
        const rr = b.r * Math.pow(k, 0.6)
        if (rr > 0.5) mg.drawImage(spr, b.x - rr, b.y - rr, rr * 2, rr * 2)
      }
      tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, W, H); tg.drawImage(B, 0, 0)
      tg.globalCompositeOperation = 'destination-in'; tg.drawImage(M, 0, 0)
      ctx.drawImage(A, 0, 0); ctx.drawImage(T, 0, 0)
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) } else cancelAnimationFrame(raf)
    })
    const ro = new ResizeObserver(() => { size(); ctx.drawImage(A, 0, 0) })
    const w = wrap.current
    w.addEventListener('pointermove', point)
    w.addEventListener('pointerdown', point)
    ;(document.fonts?.ready || Promise.resolve()).then(() => { if (!disposed) { size(); ctx.drawImage(A, 0, 0) } })
    size(); ctx.drawImage(A, 0, 0)
    io.observe(w); ro.observe(w)
    return () => {
      disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      w.removeEventListener('pointermove', point); w.removeEventListener('pointerdown', point)
    }
  }, [m])

  return (
    <section className="manifest" id="manifest">
      <div className="wrap">
        <h2 className="sr">{m.label}</h2>
        <div className="reveal">
          <div ref={wrap} className="reveal-box">
            {reduced ? (
              <div className="reveal-static"><span className="a">{m.a}</span><span className="b">{m.b}</span></div>
            ) : <canvas ref={cv} aria-hidden="true" />}
            <p className="sr">{m.a} → {m.b}</p>
          </div>
        </div>
        <div className="reveal-foot">
          <p className="lede">{m.caption}</p>
          {!reduced && <p className="hint">{m.hint}</p>}
        </div>
      </div>
    </section>
  )
}
