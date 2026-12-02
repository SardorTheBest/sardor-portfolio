import { useRef } from 'react'
import { Rv, useWipe, useCopy } from '../lib/hooks.jsx'
import { contacts } from '../data'

export function Masthead({ d, lang, setLang, langs }) {
  const date = new Date().toLocaleDateString(d.locale, { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <header className="mast">
      <a href="#top" className="logo" aria-label="Sardor Aminov, top of page">S.A</a>
      <p className="mast-mid mono">{d.mast.city}, {date}</p>
      <div className="lang" role="group" aria-label="Language">
        {langs.map((l) => (
          <button key={l} className={l === lang ? 'on' : ''} onClick={() => setLang(l)} aria-pressed={l === lang}>{l.toUpperCase()}</button>
        ))}
      </div>
    </header>
  )
}

export function About({ d }) {
  const ref = useRef(null)
  useWipe(ref)
  const c = d.about.cards
  return (
    <section id="about" className="sheet s-paper2" ref={ref} aria-labelledby="about-h">
      <div className="wrap">
        <Rv as="h2" className="h2" id="about-h">{d.about.title}</Rv>
        <p className="lede">{d.about.sub}</p>
        <div className="paper-grid">
          <div className="story lead"><span className="mono tag">{c[0].k}</span><h3>{c[0].t}</h3><p>{c[0].d}</p></div>
          <div className="story"><span className="mono tag">{c[1].k}</span><h3>{c[1].t}</h3><p>{c[1].d}</p></div>
          <div className="story"><span className="mono tag">{c[2].k}</span><h3>{c[2].t}</h3><p>{c[2].d}</p></div>
          <div className="story"><span className="mono tag">{c[3].k}</span><h3>{c[3].t}</h3><p>{c[3].d}</p></div>
          <div className="age"><b>14</b><span className="mono">{d.about.ageLabel}, {d.about.city}</span></div>
        </div>
      </div>
    </section>
  )
}

export function Stack({ d }) {
  const ref = useRef(null)
  useWipe(ref)
  return (
    <section id="stack" className="sheet s-ink" ref={ref} aria-labelledby="stack-h">
      <div className="wrap">
        <Rv as="h2" className="h2" id="stack-h">{d.stack.title}</Rv>
        <div className="stack-grid">
          {d.stack.groups.map((g) => (
            <div key={g.h} className="scol">
              <h3>{g.h}</h3>
              <ul>{g.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Media({ d }) {
  const ref = useRef(null)
  useWipe(ref)
  const [cardDone, copyCard] = useCopy()
  const [linkDone, copyLink] = useCopy()
  const card = [
    d.name,
    d.about.roles.map((r) => `• ${r}`).join('\n'),
    '',
    Object.values(d.work.list).map((p) => `${p.name}: ${p.line}`).join('\n'),
    ...contacts.map((c) => `${d.media.labels[c.key]}: ${c.value}`),
  ].join('\n')
  return (
    <section id="media" className="sheet s-accent" ref={ref} aria-labelledby="media-h">
      <div className="wrap">
        <Rv as="h2" className="h2" id="media-h">{d.media.title}</Rv>
        <p className="lede">{d.media.sub}</p>
        <div className="pass">
          <p className="pass-tag">{d.media.pass}</p>
          <h3>{d.name}</h3>
          <p className="mono">{d.about.ageLabel === 'лет' ? '14 лет' : `14 ${d.about.ageLabel}`}, {d.about.city}</p>
          <ul>{d.about.roles.map((r) => <li key={r}>{r}</li>)}</ul>
          <p className="topics">{d.media.topics}</p>
          <div className="tags">{d.media.topicList.map((t) => <span key={t} className="mono">{t}</span>)}</div>
          {contacts.length > 0 && (
            <div className="contacts">
              {contacts.map((c) => <a key={c.key} href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"><span className="mono">{d.media.labels[c.key]}</span><b>{c.value}</b></a>)}
            </div>
          )}
          <div className="cta">
            <button className={`btn solid ${cardDone ? 'done' : ''}`} onClick={() => copyCard(card)}>{cardDone ? d.media.copied : d.media.copyCard}</button>
            <button className={`btn ${linkDone ? 'done' : ''}`} onClick={() => copyLink(window.location.href)}>{linkDone ? d.media.copied : d.media.copyLink}</button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer({ d }) {
  return (
    <footer className="foot">
      <span>© {new Date().getFullYear()} {d.name}</span>
      <span>{d.footer.made}</span>
    </footer>
  )
}
