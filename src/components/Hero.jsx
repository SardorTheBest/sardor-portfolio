import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from '../lib/gsap'
import { createFly } from '../scene/fly'
import { CONFIG } from '../config'
import { reduced, hasWebGL, isMobile } from '../lib/env'
import { TypeLine } from '../lib/hooks.jsx'
import { projectIds } from '../data'

function Stamp() {
  return (
    <svg className="stamp" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="circ" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
      <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fontSize="9.2" letterSpacing="1.6" fill="currentColor"><textPath href="#circ">IT LEADER ✦ AI BUILDER ✦ GREENOVA ✦ </textPath></text>
      <text x="60" y="68" textAnchor="middle" fontSize="22" fontWeight="900" fill="currentColor" fontFamily="Playfair Display, serif">S.A</text>
    </svg>
  )
}

export default function Hero({ d }) {
  const root = useRef(null)
  const canvas = useRef(null)
  const flyRef = useRef(null)
  const [mode, setMode] = useState(reduced || !hasWebGL() ? 'static' : 'webgl')
  const [active, setActive] = useState(-1)

  const stations = projectIds.map((id, i) => {
    const p = d.work.list[id]
    return { num: String(i + 1).padStart(2, '0'), title: p.name, tag: p.type, line: p.line }
  })

  useEffect(() => {
    if (mode !== 'webgl') return
    const fly = createFly(canvas.current, { onStation: setActive, onFail: () => setMode('static') })
    if (!fly) { setMode('static'); return }
    flyRef.current = fly
    const len = isMobile() ? CONFIG.fly.scrollLengthMobile : CONFIG.fly.scrollLengthDesktop
    const el = root.current
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: `+=${len}%`, pin: true, anticipatePin: 1,
      onUpdate: (s) => { fly.setProgress(s.progress); el.style.setProperty('--p', s.progress.toFixed(4)) },
    })
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? fly.start() : fly.stop()), { threshold: 0 })
    io.observe(el)
    return () => { io.disconnect(); st.kill(); fly.dispose(); flyRef.current = null }
  }, [mode])

  // Смена языка пересобирает частицы имени и вырезки.
  useEffect(() => {
    if (mode !== 'webgl' || !flyRef.current) return
    flyRef.current.setName(d.nameLines)
    flyRef.current.setStations(stations)
  }, [mode, d]) // eslint-disable-line react-hooks/exhaustive-deps

  const cur = active >= 0 ? stations[active] : null

  return (
    <section className={`hero ${mode}`} ref={root} id="top">
      <h1 className="sr">{d.hero.h1}</h1>
      {mode === 'webgl' ? <canvas ref={canvas} className="fly" aria-hidden="true" /> : (
        <div className="hero-static">
          <p className="kicker">{d.hero.kicker}</p>
          <div className="static-name" aria-hidden="true">{d.nameLines.map((l) => <span key={l}>{l}</span>)}</div>
          <p className="lede">{d.hero.staticLead}</p>
        </div>
      )}

      <div className="hero-intro">
        <p className="kicker top">{d.hero.kicker}</p>
        <div className="hero-bottom">
          <TypeLine items={d.hero.typed} />
          <p className="hint">{d.hero.scroll} ↓</p>
        </div>
        <Stamp />
      </div>

      {mode === 'webgl' && (
        <div className="hero-bar">
          <div className={`passing ${cur ? 'on' : ''}`}>
            {cur && <><b>{cur.num}</b><span>{cur.title}</span><em>{cur.tag}</em></>}
          </div>
          <div className="ruler" aria-hidden="true"><i /></div>
        </div>
      )}
    </section>
  )
}
