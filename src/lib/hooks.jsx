import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from './gsap'
import { reduced } from './env'

// Появление блока при прокрутке (маска clip-path + сдвиг).
export function Rv({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null)
  const [on, setOn] = useState(reduced)
  useEffect(() => {
    if (reduced) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '0px 0px -10% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`rv ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

// Масочный переход секции: «лист» раскрывается через clip-path при скролле.
export function useWipe(ref) {
  useEffect(() => {
    if (reduced) return
    const tw = gsap.fromTo(
      ref.current,
      { clipPath: 'inset(12% 5% 0% 5% round 36px 36px 0px 0px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 96%', end: 'top 38%', scrub: true } },
    )
    return () => { tw.scrollTrigger?.kill(); tw.kill() }
  }, [ref])
}

export function useCopy() {
  const [done, setDone] = useState(false)
  const copy = useCallback(async (text) => {
    try { await navigator.clipboard.writeText(text) } catch {
      const t = document.createElement('textarea')
      t.value = text; document.body.appendChild(t); t.select()
      try { document.execCommand('copy') } catch { /* нет доступа к буферу */ }
      t.remove()
    }
    setDone(true)
    setTimeout(() => setDone(false), 1800)
  }, [])
  return [done, copy]
}

// Печатающаяся строка (микро-анимация интерфейса).
export function TypeLine({ items }) {
  const [txt, setTxt] = useState(reduced ? items[0] : '')
  useEffect(() => {
    if (reduced) { setTxt(items[0]); return }
    let i = 0, c = 0, dir = 1, tm
    const tick = () => {
      const s = items[i]
      c += dir
      setTxt(s.slice(0, c))
      let delay = dir > 0 ? 38 : 18
      if (dir > 0 && c >= s.length) { dir = -1; delay = 1700 }
      else if (dir < 0 && c <= 0) { dir = 1; i = (i + 1) % items.length; delay = 300 }
      tm = setTimeout(tick, delay)
    }
    tm = setTimeout(tick, 600)
    return () => clearTimeout(tm)
  }, [items])
  return (
    <p className="typed">
      <span className="mono">&gt;</span> {txt}<i className="caret" />
    </p>
  )
}
