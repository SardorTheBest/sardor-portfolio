import { useEffect, useRef, useState } from 'react'
import { media, shot, CAPTURED } from '../data'
import { reduced } from '../lib/env'

const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '')

// Мини-экран для карточки карусели: первый кадр проекта в рамке.
export function Thumb({ id }) {
  const m = media[id]
  if (!m) return null
  const v = m.views[0]
  return (
    <div className={`thumb ${v.device}`} aria-hidden="true">
      <div className="thumb-bar"><i /><i /><i /></div>
      <img src={shot(v.shots[0].k)} alt="" loading="lazy" decoding="async" />
    </div>
  )
}

/*
  Консоль превью: окно браузера или телефона со снимком сайта.
  Кадры переключаются масочной «сканирующей» шторкой, длинные страницы листаются внутри окна.
*/
export default function Preview({ id, d, lang }) {
  const m = media[id]
  const [vi, setVi] = useState(() => (window.innerWidth < 760 && m?.views.findIndex((v) => v.device === 'phone') > -1 ? m.views.findIndex((v) => v.device === 'phone') : 0))
  const [si, setSi] = useState(0)
  const [auto, setAuto] = useState(!reduced)
  const screen = useRef(null)
  if (!m) return null

  const view = m.views[vi]
  const cur = view.shots[Math.min(si, view.shots.length - 1)]
  const scrolling = !!cur.scroll
  const t = d.work.view
  const date = new Date(CAPTURED).toLocaleDateString(d.locale, { day: '2-digit', month: '2-digit', year: 'numeric' })

  const pickView = (i) => { setVi(i); setSi(0); setAuto(!reduced) }

  // Автопрокрутка длинной страницы: вниз, пауза, вверх. Любое касание пользователя её останавливает.
  useEffect(() => {
    const el = screen.current
    if (!el || !scrolling || !auto || reduced) return
    let raf = 0, dir = 1, hold = 0, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)
    const stop = () => setAuto(false)
    const evs = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    evs.forEach((e) => el.addEventListener(e, stop, { passive: true }))
    el.scrollTop = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      if (hold > 0) { hold--; return }
      const max = el.scrollHeight - el.clientHeight
      el.scrollTop += dir * Math.max(1.2, max / 700)
      if (el.scrollTop >= max - 1) { dir = -1; hold = 80 }
      if (el.scrollTop <= 0 && dir < 0) { dir = 1; hold = 60 }
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect(); evs.forEach((e) => el.removeEventListener(e, stop)) }
  }, [scrolling, auto, vi, si])

  return (
    <section className="console" aria-label={t.title}>
      <span className="br tl" /><span className="br tr" /><span className="br bl" /><span className="br brr" />

      <div className="con-top mono">
        <span className="con-id"><b>{t.snapshot}</b> {date}</span>
        <span className="con-url">{host(m.url)}</span>
        {m.views.length > 1 && (
          <div className="seg2" role="group" aria-label={t.device}>
            {m.views.map((v, i) => (
              <button key={v.device} className={i === vi ? 'on' : ''} aria-pressed={i === vi} onClick={() => pickView(i)}>{t[v.device]}</button>
            ))}
          </div>
        )}
      </div>

      <div className="con-stage">
        <div className={`dev ${view.device}`}>
          {view.device === 'desktop' ? (
            <div className="dev-bar"><i /><i /><i /><span className="mono">{host(m.url)}</span></div>
          ) : <div className="island" aria-hidden="true" />}
          <div className={`screen ${scrolling ? 'scroll' : ''}`} ref={screen} tabIndex={scrolling ? 0 : -1} aria-label={cur.label[lang]}>
            {scrolling ? (
              <img src={shot(cur.k)} alt={`${host(m.url)}: ${cur.label[lang]}`} decoding="async" />
            ) : view.shots.map((s, i) => (
              <img key={s.k} className={`frame ${i === si ? 'on' : ''}`} src={shot(s.k)} alt={i === si ? `${host(m.url)}: ${s.label[lang]}` : ''} aria-hidden={i !== si} decoding="async" />
            ))}
            {!scrolling && <span key={`${vi}-${si}`} className="scan" aria-hidden="true" />}
          </div>
        </div>
      </div>

      <div className="con-bot mono">
        <div className="shots" role="tablist" aria-label={t.frames}>
          {view.shots.length > 1 && view.shots.map((s, i) => (
            <button key={s.k} role="tab" aria-selected={i === si} className={i === si ? 'on' : ''} onClick={() => setSi(i)}>
              <b>{String(i + 1).padStart(2, '0')}</b> {s.label[lang]}
            </button>
          ))}
          {scrolling && (
            <button className={auto ? 'on' : ''} aria-pressed={auto} onClick={() => setAuto((a) => !a)}>{auto ? t.pause : t.play}</button>
          )}
        </div>
        <a className="open-site" href={m.url} target="_blank" rel="noreferrer">{t.open} ↗</a>
      </div>
      {scrolling && <p className="con-hint mono">{t.scrollHint}</p>}
    </section>
  )
}
