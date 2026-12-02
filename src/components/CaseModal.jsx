import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { reduced } from '../lib/env'
import { projectIds } from '../data'
import Preview from './Preview'

// Кейс проекта: «газетная полоса», раскрывается кругом из точки клика (clip-path).
export default function CaseModal({ id, origin, d, lang, onClose }) {
  const el = useRef(null)
  const closeBtn = useRef(null)
  const p = d.work.list[id]
  const n = projectIds.indexOf(id) + 1
  const circle = (r) => `circle(${r}px at ${origin.x}px ${origin.y}px)`

  useEffect(() => {
    const r = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y))
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    if (reduced) gsap.set(el.current, { clipPath: circle(r) })
    else gsap.fromTo(el.current, { clipPath: circle(0) }, { clipPath: circle(r), duration: 0.9, ease: 'power3.inOut' })
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = prev }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function close() {
    const r = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y))
    if (reduced) return onClose()
    gsap.fromTo(el.current, { clipPath: circle(r) }, { clipPath: circle(0), duration: 0.6, ease: 'power3.inOut', onComplete: onClose })
  }

  return (
    <div className="case" ref={el} role="dialog" aria-modal="true" aria-label={p.name}>
      <div className="case-in wrap">
        <div className="case-bar mono">
          <span>{p.type}</span>
          <button ref={closeBtn} className="btn" onClick={close}>{d.work.close} ✕</button>
        </div>
        <h2 className="case-h">{p.name}</h2>
        <p className="case-lede">{p.line}</p>
        <Preview id={id} d={d} lang={lang} />
        <div className="case-cols">
          <div><h4 className="mono">{d.work.task}</h4><p>{p.task}</p></div>
          <div><h4 className="mono">{d.work.result}</h4><p>{p.result}</p></div>
        </div>
        <h4 className="mono">{d.work.tech}</h4>
        <div className="tags">{p.tags.map((t) => <span key={t} className="mono">{t}</span>)}</div>
      </div>
    </div>
  )
}
