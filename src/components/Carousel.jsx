import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { CONFIG } from '../config'
import { reduced } from '../lib/env'
import { projectIds, media } from '../data'
import { Thumb } from './Preview'

function Face({ i, id, d, onOpen, canFocus }) {
  const p = d.work.list[id]
  return (
    <article className={`face v${i % 4}`} style={{ '--i': i }} data-id={id}>
      <div className="face-in">
        <p className="face-top mono">{p.type}</p>
        {media[id] ? <Thumb id={id} /> : <div className="face-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</div>}
        <h3>{p.name}</h3>
        {!media[id] && <p>{p.line}</p>}
        <div className="tags">{p.tags.map((t) => <span key={t} className="mono">{t}</span>)}</div>
        <button className="btn" aria-label={`${d.work.open}: ${p.name}`} onClick={(e) => onOpen(id, e.clientX, e.clientY)} tabIndex={canFocus ? 0 : -1}>{d.work.open} <i>↗</i></button>
      </div>
    </article>
  )
}

/*
  Цилиндрическая карусель: грани стоят по кругу (rotateY + translateZ), цилиндр поворачивается скроллом.
  Скролл «пинит» секцию, ScrollTrigger даёт прогресс, GSAP добавляет инерцию.
*/
export default function Carousel({ d, onOpen }) {
  const root = useRef(null)
  const cyl = useRef(null)
  const stRef = useRef(null)
  const [idx, setIdx] = useState(0)
  const n = projectIds.length
  const flat = reduced

  useEffect(() => {
    if (flat) return
    const step = 360 / n
    const faces = [...cyl.current.children]
    const state = { a: 0 }
    let R = 600

    const sizeIt = () => {
      const cw = Math.min(window.innerWidth * 0.78, 420)
      const ch = Math.max(300, Math.min(window.innerHeight - 250, cw * 1.35))
      R = (cw / 2) / Math.tan(Math.PI / n) + cw * CONFIG.carousel.gap
      const s = root.current.style
      s.setProperty('--cw', `${cw}px`); s.setProperty('--ch', `${ch}px`); s.setProperty('--step', `${step}deg`); s.setProperty('--R', `${R}px`)
    }
    const apply = () => {
      cyl.current.style.transform = `translateZ(${-R}px) rotateY(${-state.a}deg)`
      faces.forEach((f, i) => {
        const diff = Math.abs(((i * step - state.a) % 360 + 540) % 360 - 180)
        f.style.opacity = diff > 110 ? 0 : String(Math.max(0, 1 - diff / 150))
        f.style.pointerEvents = diff < 25 ? 'auto' : 'none'
      })
      setIdx(((Math.round(state.a / step) % n) + n) % n)
    }
    sizeIt(); apply()

    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top top', pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      end: () => `+=${Math.round((n - 1) * window.innerHeight * CONFIG.carousel.scrollPerCard)}`,
      snap: { snapTo: 1 / (n - 1), duration: { min: 0.15, max: 0.5 }, delay: 0.08, ease: 'power2.inOut' },
      onUpdate: (s) => {
        gsap.to(state, { a: s.progress * (n - 1) * step, duration: 0.6, ease: 'power3.out', overwrite: true, onUpdate: apply })
      },
      onRefresh: () => { sizeIt(); apply() },
    })
    stRef.current = st
    const onResize = () => { sizeIt(); apply() }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); gsap.killTweensOf(state); st.kill(); stRef.current = null }
  }, [flat, n])

  const goTo = (i) => {
    const st = stRef.current
    if (!st) return
    const k = Math.max(0, Math.min(n - 1, i))
    window.scrollTo({ top: st.start + ((st.end - st.start) * k) / (n - 1), behavior: 'smooth' })
  }
  useEffect(() => {
    if (flat) return
    const onKey = (e) => {
      const r = root.current.getBoundingClientRect()
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return
      if (e.key === 'ArrowRight') goTo(idx + 1)
      if (e.key === 'ArrowLeft') goTo(idx - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className={`work ${flat ? 'flat' : ''}`} id="work" ref={root} aria-labelledby="work-h">
      <div className="work-head wrap">
        <div>
          <h2 className="h2" id="work-h">{d.work.title}</h2>
        </div>
        {!flat && <p className="counter" aria-live="polite"><b>{String(idx + 1).padStart(2, '0')}</b> {d.work.of} {String(n).padStart(2, '0')}</p>}
      </div>
      <div className="stage">
        <div className="cyl" ref={cyl}>
          {projectIds.map((id, i) => <Face key={id} i={i} id={id} d={d} onOpen={onOpen} canFocus={flat || i === idx} />)}
        </div>
      </div>
      {!flat && (
        <div className="work-foot wrap">
          <button className="round" onClick={() => goTo(idx - 1)} aria-label={d.work.prev}>←</button>
          <div className="dots" role="tablist">
            {projectIds.map((id, i) => <button key={id} className={i === idx ? 'on' : ''} onClick={() => goTo(i)} aria-label={d.work.list[id].name} />)}
          </div>
          <button className="round" onClick={() => goTo(idx + 1)} aria-label={d.work.next}>→</button>
          <p className="hint">{d.work.hint}</p>
        </div>
      )}
    </section>
  )
}
