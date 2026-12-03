// Библиотека компонентов bedware: вкладки по группам, у каждого образца имя, код и постоянный якорь.
// Собирается командой `npm run library` в папку site/ (статический сайт). Руками страницу не правят:
// образцы — packages/ui/demo/stories.tsx, имена токенов и картинок — library/catalog.ts.
import { Fragment, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { InputField, Toast } from '../packages/ui/src'
import { TABS } from './catalog'
import { sections, type Entry, type Manifest, type Section } from './entries'

declare const __LIBRARY_MANIFEST__: Manifest
const manifest = __LIBRARY_MANIFEST__
const SECTIONS = sections(manifest)

const THEMES: [string, string][] = [
  ['dark', 'тёмная'], ['light', 'светлая'], ['dark-soft', 'тёмная мягкая'], ['light-paper', 'бумага'], ['light-soft', 'бумага мягкая'], ['light-steel', 'сталь'], ['light-stone', 'камень'],
]

const store = {
  get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* без хранилища тема просто не запоминается */ } },
}

function setTheme(t: string) {
  const el = document.documentElement
  el.dataset.theme = t.split('-')[0]
  el.dataset.themeVariant = t
  store.set('bw-library-theme', t)
}

/** Куда ведёт хеш: вкладка, раздел или образец. */
function resolve(hash: string): { tab: string; target?: string } | null {
  const h = decodeURIComponent(hash.replace(/^#/, ''))
  if (!h) return null
  if (TABS.some((t) => t.id === h)) return { tab: h }
  for (const s of SECTIONS) {
    if (s.anchor === h) return { tab: s.tab, target: h }
    if (s.entries.some((e) => e.anchor === h)) return { tab: s.tab, target: h }
  }
  return null
}

const linkTo = (anchor: string) => `${location.href.split('#')[0]}#${anchor}`

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* file:// или нет разрешения */ }
  const area = document.createElement('textarea')
  area.value = text
  document.body.append(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  return ok
}

// ——— Отрисовка записей ———

function StorySample({ entry }: { entry: Extract<Entry, { kind: 'story' }> }) {
  const { story, sample } = entry
  const { Demo } = sample
  const body = sample.bare ? <Demo /> : <div className="line"><Demo /></div>
  return <>{story.wrap && !sample.live ? story.wrap([<Fragment key={sample.id}>{body}</Fragment>]) : body}</>
}

function ColorSample({ entry }: { entry: Extract<Entry, { kind: 'color' }> }) {
  const { token } = entry
  const values = typeof token.value === 'string' ? { все: token.value } : token.value
  return (
    <div className="lib-color">
      <i style={{ background: `var(--bw-${token.name})` }} />
      <div>
        <p className="lib-usage">{token.usage}</p>
        <dl>{Object.entries(values).map(([theme, v]) => <div key={theme}><dt>{theme}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </div>
  )
}

function TypeSample({ entry }: { entry: Extract<Entry, { kind: 'type' }> }) {
  const { style, family } = entry
  return (
    <div className="lib-type" style={{
      font: `${style.fontWeight} ${style.fontSize}/${style.lineHeight} var(--bw-font-${family})`,
      textTransform: style.textTransform as never, letterSpacing: style.letterSpacing,
    }}>{style.name === 'wordmark' ? 'bedware' : 'Запуск по клавише — Run 1234'}</div>
  )
}

function SizeSample({ entry }: { entry: Extract<Entry, { kind: 'size' }> }) {
  const { group, value, usage } = entry
  let figure: ReactNode = null
  if (group === 'spacing') figure = <span className="lib-bar" style={{ width: value }} />
  if (group === 'radius') figure = <span className="lib-box" style={{ borderRadius: value }} />
  if (group === 'shadow') figure = <span className="lib-box lib-box--shadow" style={{ boxShadow: `var(--bw-${entry.anchor.slice(5)})` }} />
  if (group === 'motion') figure = <span className="lib-motion" style={{ transitionDuration: value }}><i /></span>
  return <div className="lib-size">{figure}<span className="lib-value">{value}</span><p className="lib-usage">{usage}</p></div>
}

function ImageSample({ entry }: { entry: Extract<Entry, { kind: 'image' }> }) {
  const { image } = entry
  if (image.size) {
    // Значок трея: в настоящем размере (1× и 2× на 1×) и крупно, по пикселям.
    return (
      <div className="lib-tray">
        <img src={image.file} alt="" width={image.size} height={image.size} />
        {image.file2x && <img src={image.file2x} alt="" width={image.size} height={image.size} />}
        <img className="lib-pixels" src={image.file} alt={image.title} width={image.size * 4} height={image.size * 4} />
      </div>
    )
  }
  return <div className={image.dark ? 'lib-img lib-img--dark' : 'lib-img'}><img src={image.file} alt={image.title} loading="lazy" /></div>
}

function EntryBody({ entry }: { entry: Entry }) {
  switch (entry.kind) {
    case 'story': return <StorySample entry={entry} />
    case 'color': return <ColorSample entry={entry} />
    case 'type': return <TypeSample entry={entry} />
    case 'size': return <SizeSample entry={entry} />
    case 'image': return <ImageSample entry={entry} />
  }
}

function Card({ entry, onCopy, hit }: { entry: Entry; onCopy: (anchor: string, title: string) => void; hit: boolean }) {
  const wide = (entry.kind === 'story' || entry.kind === 'image') && entry.wide
  const compact = entry.kind === 'color' || entry.kind === 'size' || (entry.kind === 'image' && !!entry.image.size)
  return (
    <article className={['lib-card', wide && 'lib-card--wide', compact && 'lib-card--compact', hit && 'lib-card--hit'].filter(Boolean).join(' ')} id={entry.anchor}>
      <header>
        <a className="lib-name" href={`#${entry.anchor}`} title="Скопировать ссылку на образец" onClick={(ev) => { ev.preventDefault(); onCopy(entry.anchor, entry.title) }}>{entry.title}</a>
        <code className="lib-code">{entry.code}</code>
        <span className="lib-anchor">#{entry.anchor}</span>
      </header>
      <div className="lib-body"><EntryBody entry={entry} /></div>
    </article>
  )
}

function SectionView({ section, onCopy, hit, entries }: { section: Section; onCopy: (anchor: string, title: string) => void; hit: string; entries: Entry[] }) {
  return (
    <section className="lib-section" id={section.anchor}>
      <div className="lib-section__head">
        <h2><a href={`#${section.anchor}`} onClick={(ev) => { ev.preventDefault(); onCopy(section.anchor, section.title) }}>{section.title}</a></h2>
        {section.code && <code>{section.code}</code>}
      </div>
      {section.subtitle && <p className="lib-muted">{section.subtitle}</p>}
      {section.note && <ul className="lib-note">{section.note.map((n) => <li key={n}><code>{n}</code></li>)}</ul>}
      {entries.length > 0 && <div className="lib-grid">{entries.map((e) => <Card key={e.anchor} entry={e} onCopy={onCopy} hit={hit === e.anchor} />)}</div>}
    </section>
  )
}

const normalize = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

function App() {
  const first = resolve(location.hash)
  const [tab, setTab] = useState(first?.tab ?? TABS[0].id)
  const [hit, setHit] = useState(first?.target ?? '')
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [theme, setThemeState] = useState(() => {
    const t = new URLSearchParams(location.search).get('theme') ?? store.get('bw-library-theme') ?? 'dark'
    return THEMES.some(([id]) => id === t) ? t : 'dark'
  })
  useEffect(() => setTheme(theme), [theme])

  useEffect(() => {
    const go = () => {
      const r = resolve(location.hash)
      if (!r) return
      setQuery('')
      setTab(r.tab)
      setHit(r.target ?? '')
      if (!r.target) window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])

  // Прокрутка к образцу после того, как вкладка отрисована.
  useEffect(() => {
    if (!hit) return
    const el = document.getElementById(hit)
    el?.scrollIntoView({ block: 'center' })
  }, [hit, tab])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const onCopy = async (anchor: string, title: string) => {
    history.replaceState(null, '', `#${anchor}`)
    setHit(anchor)
    const ok = await copy(linkTo(anchor))
    setToast(ok ? `Ссылка на «${title}» скопирована` : `Ссылка в адресной строке: #${anchor}`)
  }

  const pickTab = (id: string) => {
    setQuery('')
    setTab(id)
    setHit('')
    history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0 })
  }

  const q = normalize(query.trim())
  const visible = useMemo(() => {
    if (!q) return SECTIONS.filter((s) => s.tab === tab).map((s) => ({ section: s, entries: s.entries }))
    return SECTIONS.map((s) => {
      const sectionHit = normalize(`${s.title} ${s.code ?? ''} ${s.anchor}`).includes(q)
      return { section: s, entries: sectionHit ? s.entries : s.entries.filter((e) => normalize(`${e.title} ${e.code} ${e.anchor}`).includes(q)) }
    }).filter((x) => x.entries.length > 0)
  }, [q, tab])

  const current = TABS.find((t) => t.id === tab)!
  return (
    <>
      <header className="lib-top">
        <div className="lib-top__row">
          <a className="lib-logo" href={`#${TABS[0].id}`} onClick={(ev) => { ev.preventDefault(); pickTab(TABS[0].id) }}>bedware</a>
          <span className="lib-title">библиотека компонентов <span className="lib-muted">@bedware/ui {manifest.version}</span></span>
          <span className="lib-search"><InputField size="sm" placeholder="Найти: «кнопка малая», Button.sm, plate…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Поиск по библиотеке" /></span>
          <label className="lib-theme">тема
            <select value={theme} onChange={(e) => setThemeState(e.target.value)}>{THEMES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
          </label>
        </div>
        <nav className="lib-tabs" aria-label="Группы">
          {TABS.map((t) => (
            <a key={t.id} href={`#${t.id}`} aria-current={!q && t.id === tab ? 'page' : undefined} onClick={(ev) => { ev.preventDefault(); pickTab(t.id) }}>{t.title}</a>
          ))}
        </nav>
      </header>
      <main className="lib-main">
        {q
          ? <p className="lib-muted lib-about">Найдено по «{query.trim()}»: {visible.reduce((n, x) => n + x.entries.length, 0)}. Очистите поиск, чтобы вернуться к вкладке.</p>
          : <p className="lib-muted lib-about">{current.about} Нажмите на имя образца — ссылка на него скопируется.</p>}
        {visible.map(({ section, entries }) => <SectionView key={section.anchor} section={section} entries={entries} onCopy={onCopy} hit={hit} />)}
      </main>
      {toast && <div className="lib-toast"><Toast tone="success">{toast}</Toast></div>}
    </>
  )
}

createRoot(document.getElementById('app')!).render(<App />)
