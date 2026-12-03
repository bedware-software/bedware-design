// Из чего собрана библиотека: разделы и записи с постоянными якорями. Один расчёт на страницу
// (library.tsx), проверку полноты и список имён NAMES.md (tools/build-library.mjs).
import tokens from '../tokens/tokens.json'
import { stories, type Sample, type Story } from '../packages/ui/demo/stories'
import { COLOR_NAMES, SIZE_NAMES, TABS, TYPE_NAMES } from './catalog'

/** Картинка из brand/: собирает сборщик библиотеки, просматривая папки. */
export interface ImageAsset { anchor: string; title: string; file: string; file2x?: string; code: string; size?: number; dark?: boolean }

/** То, что сборщик считает на диске и передаёт странице. */
export interface Manifest {
  icons: { apps: ImageAsset[]; plates: ImageAsset[]; tray: { app: string; title: string; items: ImageAsset[] }[] }
  brand: { logos: ImageAsset[]; art: ImageAsset[] }
  /** Экспорты пакета без вида (функции, хуки, константы, классы): перечислены, но не показаны. */
  helpers: { entry: string; names: string[] }[]
  /** Переменные, которые есть в tokens.css. */
  cssVars: string[]
  version: string
}

export type Entry =
  | { kind: 'story'; anchor: string; title: string; code: string; wide?: boolean; story: Story; sample: Sample }
  | { kind: 'color'; anchor: string; title: string; code: string; token: ColorToken }
  | { kind: 'type'; anchor: string; title: string; code: string; style: TypeStyle; family: string }
  | { kind: 'size'; anchor: string; title: string; code: string; group: string; value: string; usage: string }
  | { kind: 'image'; anchor: string; title: string; code: string; wide?: boolean; image: ImageAsset }

export interface Section { anchor: string; tab: string; title: string; code?: string; subtitle?: string; entries: Entry[]; note?: string[] }

interface ColorToken { name: string; usage: string; value: Record<string, string> | string }
interface TypeStyle { name: string; fontSize: string; lineHeight: string; fontWeight: number | string; letterSpacing?: string; textTransform?: string }

const dark = (v: Record<string, string> | string) => (typeof v === 'string' ? v : v.dark)
const name = <T>(map: Record<string, T>, key: string) => map[key] ?? `⚠ без имени: ${key}`

export function sections(m: Manifest): Section[] {
  const out: Section[] = []
  const T = tokens as unknown as {
    color: { tokens: ColorToken[] }
    type: { families: Record<string, string>; groups: { name: string; family: string; styles: TypeStyle[] }[] }
    spacing: { tokens: { name: string; value: string; usage: string }[] }
    radius: { tokens: { name: string; value: string; usage: string }[] }
    shadow: { tokens: { name: string; value: Record<string, string> | string; usage: string }[] }
    motion: { tokens: { name: string; value: string; usage: string }[] }
  }
  const cssVar = (n: string) => (m.cssVars.includes(`--bw-${n}`) ? `var(--bw-${n})` : `${n} (в tokens.json; переменной в tokens.css нет)`)

  // Основы
  out.push({
    anchor: 'colors', tab: 'foundations', title: 'Цвета', code: 'tokens/tokens.json → color',
    subtitle: 'Смысловые токены. Образец — в выбранной сверху теме; справа значения тёмной и светлой темы.',
    entries: T.color.tokens.map((t) => ({ kind: 'color', anchor: `color.${t.name}`, title: name(COLOR_NAMES, t.name), code: cssVar(t.name), token: t })),
  })
  out.push({
    anchor: 'type', tab: 'foundations', title: 'Шрифты и текстовые стили', code: 'tokens/tokens.json → type',
    subtitle: 'Inter для текста, JetBrains Mono для акцентов и кода.',
    entries: T.type.groups.flatMap((g) => g.styles.map((st) => ({
      kind: 'type' as const, anchor: `type.${st.name}`, title: name(TYPE_NAMES, st.name), style: st, family: g.family,
      code: `font: ${st.fontWeight} ${st.fontSize}/${st.lineHeight} var(--bw-font-${g.family})${st.textTransform ? `; text-transform: ${st.textTransform}` : ''}${st.letterSpacing ? `; letter-spacing: ${st.letterSpacing}` : ''}`,
    }))),
  })
  const sizes: [string, string, { name: string; value: Record<string, string> | string; usage: string }[]][] = [
    ['spacing', 'Отступы и высоты', T.spacing.tokens], ['radius', 'Скругления', T.radius.tokens], ['shadow', 'Тени', T.shadow.tokens], ['motion', 'Движение', T.motion.tokens],
  ]
  for (const [group, title, list] of sizes) {
    out.push({
      anchor: group, tab: 'foundations', title, code: `tokens/tokens.json → ${group}`,
      entries: list.map((t) => ({ kind: 'size', anchor: `size.${t.name}`, title: name(SIZE_NAMES, t.name), code: cssVar(t.name), group, value: dark(t.value), usage: t.usage })),
    })
  }

  // Компоненты — в порядке вкладок, внутри вкладки — в порядке stories.
  for (const tab of TABS) {
    for (const story of stories.filter((st) => st.tab === tab.id)) {
      out.push({
        anchor: story.name, tab: tab.id, title: story.title, code: story.covers.join(' · '), subtitle: story.subtitle,
        entries: story.samples.map((sample) => ({ kind: 'story', anchor: `${story.name}.${sample.id}`, title: sample.title, code: sample.code, wide: sample.wide, story, sample })),
      })
    }
  }
  const helpers = m.helpers.filter((h) => h.names.length)
  if (helpers.length) {
    out.push({
      anchor: 'helpers', tab: 'keyboard', title: 'Служебное без вида', subtitle: 'Функции, хуки, константы и классы пакета. Показать нечего — перечислены, чтобы было видно всё, что есть.',
      entries: [], note: helpers.map((h) => `${h.entry}: ${h.names.join(', ')}`),
    })
  }

  // Иконки и бренд
  const images = (list: ImageAsset[], wide = false): Entry[] => list.map((image) => ({ kind: 'image', anchor: image.anchor, title: image.title, code: image.code, wide, image }))
  out.push({ anchor: 'app-icons', tab: 'icons', title: 'Иконки приложений', code: 'brand/icons/app/<приложение>/icon.png · icon.ico', subtitle: 'Выбрано: знак на пластине (II).', entries: images(m.icons.apps) })
  out.push({ anchor: 'plate-icons', tab: 'icons', title: 'Иконки-пластины', code: 'brand/icons/<приложение>-plate-<вид>.svg', subtitle: 'Исходники SVG: macOS, Windows, трей.', entries: images(m.icons.plates) })
  for (const t of m.icons.tray) out.push({ anchor: `tray-${t.app}`, tab: 'icons', title: t.title, code: `brand/icons/app/${t.app}/tray/`, subtitle: 'Каждый значок — 1× и 2× в настоящем размере и крупно.', entries: images(t.items) })
  out.push({ anchor: 'logos', tab: 'brand', title: 'Логотип и названия', code: 'brand/logo/', subtitle: 'Собирается командой npm run logo; постеры — python tools/build-posters.py.', entries: images(m.brand.logos) })
  out.push({ anchor: 'art', tab: 'brand', title: 'Иллюстрации', code: 'brand/illustrations/ · brand/*.png', subtitle: 'Для сайта и пустых состояний; в элементы интерфейса не переносятся.', entries: images(m.brand.art, true) })
  return out
}
