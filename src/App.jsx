import { useEffect, useState } from 'react'
import { ScrollTrigger } from './lib/gsap'
import { L, LANGS } from './i18n'
import Hero from './components/Hero'
import Manifest from './components/Manifest'
import Carousel from './components/Carousel'
import CaseModal from './components/CaseModal'
import { Masthead, About, Stack, Media, Footer } from './components/Sections'

function initialLang() {
  try {
    const s = localStorage.getItem('lang')
    if (LANGS.includes(s)) return s
  } catch { /* хранилище недоступно */ }
  return 'ru'
}

export default function App() {
  const [lang, setLang] = useState(initialLang)
  const [open, setOpen] = useState(null) // { id, x, y }
  const d = L[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('lang', lang) } catch { /* ок */ }
    const r = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(r)
  }, [lang])

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    const onPop = () => { if (window.location.hash !== '#case') setOpen(null) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openCase = (id, x, y) => {
    try { window.history.pushState(null, '', '#case') } catch { /* iframe без history */ }
    setOpen({ id, x, y })
  }
  const closeCase = () => {
    if (window.location.hash === '#case') window.history.back()
    else setOpen(null)
  }

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Masthead d={d} lang={lang} setLang={setLang} langs={LANGS} />
      <main>
        <Hero d={d} />
        <Manifest d={d} />
        <About d={d} />
        <Carousel d={d} onOpen={openCase} />
        <Stack d={d} />
        <Media d={d} />
      </main>
      <Footer d={d} />
      {open && <CaseModal id={open.id} origin={open} d={d} lang={lang} onClose={closeCase} />}
    </>
  )
}
