// Библиотека компонентов: статический сайт в site/ и список имён library/NAMES.md.
// Запуск из корня: npm run library (перед этим npm run ui — его зовёт сама команда).
//   --check  только проверить: всё ли из @bedware/ui, токенов и brand/ есть в библиотеке и с именами,
//            и совпадает ли library/NAMES.md с тем, что получилось бы сейчас. Ничего не пишет.
// Источники: образцы — packages/ui/demo/stories.tsx; вкладки и имена прочего — library/catalog.ts;
// разметка — library/library.tsx, library/index.html, library/library.css.
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const site = join(root, 'site')
const checkOnly = process.argv.includes('--check')
const problems = []
const problem = (text) => problems.push(text)
const rel = (p) => p.replace(/\\/g, '/')

// 1. Данные для проверки: пакет, образцы, каталог — тем же кодом, что видит страница.
const tmp = join(root, 'packages/ui/demo/build/library-node.mjs')
await build({ entryPoints: [join(root, 'library/node.ts')], outfile: tmp, bundle: true, format: 'esm', platform: 'node', jsx: 'automatic', packages: 'external', logLevel: 'warning' })
const lib = await import(`${pathToFileURL(tmp).href}?t=${Date.now()}`)
const { stories, catalog } = lib

// 2. Полнота: каждый компонент из @bedware/ui и @bedware/ui/vim-form показан хотя бы в одном образце.
// Компонент — функция с заглавной буквы, не класс; контексты, хуки, функции и константы — «служебное без вида».
const isClass = (v) => typeof v === 'function' && /^class\b/.test(Function.prototype.toString.call(v))
const isComponent = (name, v) => /^[A-Z][a-z]/.test(name) && ((typeof v === 'function' && !isClass(v)) || (v && typeof v === 'object' && v.$$typeof && v.$$typeof !== Symbol.for('react.context') && v.$$typeof !== Symbol.for('react.provider')))
const entries = [['@bedware/ui', lib.ui], ['@bedware/ui/vim-form', lib.vimForm]]
const covered = new Set(stories.flatMap((s) => s.covers))
const exported = new Set()
const helpers = []
for (const [entry, mod] of entries) {
  const names = Object.keys(mod).sort()
  const shown = names.filter((n) => isComponent(n, mod[n]))
  for (const n of names) exported.add(n)
  for (const n of shown) if (!covered.has(n)) problem(`${entry}: компонент ${n} не показан в библиотеке — добавьте образец в packages/ui/demo/stories.tsx и имя в covers`)
  helpers.push({ entry, names: names.filter((n) => !shown.includes(n)) })
}
for (const n of covered) if (!exported.has(n)) problem(`stories.tsx: в covers указан ${n}, но пакет его не экспортирует`)

// Образцы: у каждого имя и код, якоря не повторяются, вкладка существует.
const tabs = new Set(catalog.TABS.map((t) => t.id))
for (const s of stories) {
  if (!tabs.has(s.tab)) problem(`stories.tsx: у ${s.name} вкладка «${s.tab}», такой нет в library/catalog.ts`)
  if (!s.samples.length) problem(`stories.tsx: у ${s.name} нет образцов`)
  for (const x of s.samples) {
    if (!/^[a-z0-9-]+$/.test(x.id)) problem(`stories.tsx: id образца «${x.id}» у ${s.name} — только строчная латиница, цифры и дефис`)
    if (!x.title || !x.code) problem(`stories.tsx: у образца ${s.name}.${x.id} нет имени или кода`)
  }
}

for (const f of lib.renderAll()) problem(`образец не отрисовался: ${f}`)

// 3. Картинки бренда: всё, что лежит в brand/, — в библиотеке и с именем.
const pngSize = (file) => readFileSync(file).readUInt32BE(16)
const list = (dir, re) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => re.test(f)).sort() : [])
const named = (map, key, where) => map[key] ?? (problem(`library/catalog.ts: нет имени для ${where}`), key)
const appName = (app) => named(catalog.APP_NAMES, app, `приложения ${app} (APP_NAMES)`)
const appTitle = { runwa: 'Runwa', vimperium: 'Vimperium', starshoy: 'Старшой' }
const apps = list('brand/icons/app', /^[a-z]+$/)
const icons = {
  apps: apps.filter((a) => existsSync(join(root, 'brand/icons/app', a, 'icon.png'))).map((a) => ({
    anchor: `icon.${a}`, title: `Иконка ${appName(a)}`, file: `brand/icons/app/${a}/icon.png`, code: `brand/icons/app/${a}/icon.png · icon.ico`,
  })),
  plates: list('brand/icons', /^[a-z]+-plate-[a-z]+\.svg$/).map((f) => {
    const [, a, kind] = /^([a-z]+)-plate-([a-z]+)\.svg$/.exec(f)
    return { anchor: `plate.${a}.${kind}`, title: `Пластина ${appName(a)}: ${named(catalog.PLATE_KINDS, kind, `вида пластины ${kind} (PLATE_KINDS)`)}`, file: `brand/icons/${f}`, code: `brand/icons/${f}`, dark: true }
  }),
  tray: apps.filter((a) => existsSync(join(root, 'brand/icons/app', a, 'tray'))).map((a) => {
    const states = list(`brand/icons/app/${a}/tray`, /^[^@]+\.png$/).map((f) => f.replace(/\.png$/, ''))
    const order = (s) => (/^\d+$/.test(s) ? Number(s) : s === 'mark' ? -1 : 100)
    states.sort((x, y) => order(x) - order(y) || x.localeCompare(y))
    return {
      app: a, title: `Значки ${appName(a)} в трее`,
      items: states.map((st) => {
        const label = /^\d+$/.test(st) ? `стол ${st}` : named(catalog.TRAY_STATES, st, `состояния трея ${a}/${st} (TRAY_STATES)`)
        const file = `brand/icons/app/${a}/tray/${st}.png`
        const file2x = `brand/icons/app/${a}/tray/${st}@2x.png`
        return { anchor: `tray.${a}.${st === '+' ? 'new' : st}`, title: `Трей ${appTitle[a] ?? a}: ${label}`, file, file2x: existsSync(join(root, file2x)) ? file2x : undefined, code: `brand/icons/app/${a}/tray/${st}.png · @2x.png · .ico`, size: pngSize(join(root, file)) }
      }),
    }
  }),
}
const slug = (f) => f.replace(/\.(svg|png|jpg)$/, (m) => (m === '.svg' || m === '.jpg' ? '' : '-png'))
const brand = {
  logos: list('brand/logo', /\.(svg|png)$/).map((f) => ({ anchor: `logo.${slug(f)}`, title: named(catalog.LOGO_NAMES, f, `brand/logo/${f} (LOGO_NAMES)`), file: `brand/logo/${f}`, code: `brand/logo/${f}` })),
  art: [...list('brand/illustrations', /\.(jpg|png)$/).map((f) => `brand/illustrations/${f}`), ...list('brand', /\.png$/).map((f) => `brand/${f}`)].map((p) => {
    const f = basename(p)
    return { anchor: `art.${slug(f)}`, title: named(catalog.ART_NAMES, f, `${p} (ART_NAMES)`), file: p, code: p }
  }),
}

// Токены: у каждого имя по-русски.
const tokens = JSON.parse(readFileSync(join(root, 'tokens/tokens.json'), 'utf8'))
for (const t of tokens.color.tokens) if (!catalog.COLOR_NAMES[t.name]) problem(`library/catalog.ts: нет имени цвета ${t.name} (COLOR_NAMES)`)
for (const g of tokens.type.groups) for (const st of g.styles) if (!catalog.TYPE_NAMES[st.name]) problem(`library/catalog.ts: нет имени текстового стиля ${st.name} (TYPE_NAMES)`)
for (const k of ['spacing', 'radius', 'shadow', 'motion']) for (const t of tokens[k].tokens) if (!catalog.SIZE_NAMES[t.name]) problem(`library/catalog.ts: нет имени токена ${t.name} (SIZE_NAMES)`)

const cssVars = [...new Set(readFileSync(join(root, 'tokens/tokens.css'), 'utf8').match(/--bw-[a-z0-9-]+(?=:)/g))]
const version = JSON.parse(readFileSync(join(root, 'packages/ui/package.json'), 'utf8')).version
const manifest = { icons, brand, helpers, cssVars, version }

// 4. Все записи страницы: якоря уникальны, имена тоже (на них ссылаются словами).
const sections = lib.sections(manifest)
const anchors = new Map()
const titles = new Map()
for (const tab of catalog.TABS) anchors.set(tab.id, 'вкладка')
for (const s of sections) {
  for (const a of [s.anchor, ...s.entries.map((e) => e.anchor)]) {
    if (anchors.has(a)) problem(`якорь #${a} повторяется`)
    anchors.set(a, s.title)
  }
  for (const e of s.entries) {
    const key = e.title.toLowerCase()
    if (titles.has(key)) problem(`имя «${e.title}» у #${e.anchor} уже есть у #${titles.get(key)}`)
    titles.set(key, e.anchor)
  }
}

// 5. Список имён: для агентов и разговоров — имя, код, якорь. Лежит в git, поэтому сверяется при проверке.
const names = [
  '# Библиотека компонентов bedware: имена',
  '',
  'Собрано командой `npm run library` из `packages/ui/demo/stories.tsx` и `library/catalog.ts`. Руками не править.',
  'Имя — как называть словами; якорь — ссылка на образец: `<адрес библиотеки>#<якорь>`.',
  'Локально: `npm run library:serve` → http://localhost:4174/',
  '',
]
for (const tab of catalog.TABS) {
  names.push(`## ${tab.title} — \`#${tab.id}\``, '')
  for (const s of sections.filter((x) => x.tab === tab.id)) {
    names.push(`### ${s.title} — \`#${s.anchor}\``, '')
    if (s.note) for (const n of s.note) names.push(`- ${n}`)
    if (s.entries.length) {
      names.push('| Имя | Код | Якорь |', '| --- | --- | --- |')
      for (const e of s.entries) names.push(`| ${e.title} | \`${e.code.replace(/\|/g, '\\|')}\` | \`#${e.anchor}\` |`)
    }
    names.push('')
  }
}
const namesText = names.join('\n')
const namesFile = join(root, 'library/NAMES.md')
const oldNames = existsSync(namesFile) ? readFileSync(namesFile, 'utf8').replace(/\r\n/g, '\n') : ''
if (checkOnly && oldNames !== namesText) problem('library/NAMES.md устарел — выполните npm run library и закоммитьте его')

if (problems.length) {
  console.error(`library: ${problems.length} ${problems.length === 1 ? 'проблема' : 'проблем(ы)'}:\n${problems.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
const count = sections.reduce((n, s) => n + s.entries.length, 0)
if (checkOnly) {
  console.log(`library: проверено — ${count} образцов, ${stories.length} компонентов, все экспорты пакета на месте`)
  process.exit(0)
}

// Фавикон: пластина бренда, как у значков трея (сетка 36, срезы слева вверху и справа внизу, кромка снизу),
// на ней «b» контуром JetBrains Mono ExtraBold — тем же шрифтом, что логотип (assets/glyphs.js).
function favicon() {
  const glyphs = Function('window', `${readFileSync(join(root, 'assets/glyphs.js'), 'utf8')}; return window.BW_GLYPHS;`)({}).jb800.glyphs
  const color = (n) => {
    const { value } = tokens.color.tokens.find((t) => t.name === n)
    const v = typeof value === 'string' ? value : value.dark
    if (!/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`library: цвет ${n} для фавикона — «${v}», ожидался #rrggbb`)
    return v
  }
  // «b» в единицах шрифта: x 66…540, y −10…730 → 13×20 в сетке 36, по центру лица пластины (18, 16).
  const s = 0.027
  const at = `translate(${(18 - 303 * s).toFixed(2)} ${(16 + 360 * s).toFixed(2)}) scale(${s} -${s})`
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">',
    `<polygon points="0,30 28,30 36,22 36,26 28,34 0,34" fill="${color('yellow-plate')}"/>`,
    `<polygon points="8,2 36,2 36,22 28,30 0,30 0,10" fill="${color('yellow')}"/>`,
    `<path transform="${at}" fill="${color('on-yellow')}" d="${glyphs.b}"/>`,
    '</svg>\n',
  ].join('')
}

// 6. Сайт.
rmSync(site, { recursive: true, force: true })
mkdirSync(site, { recursive: true })
await build({
  entryPoints: [join(root, 'library/library.tsx')],
  outfile: join(site, 'library.js'),
  bundle: true, format: 'iife', target: 'es2022', jsx: 'automatic', minify: true,
  define: { 'process.env.NODE_ENV': '"production"', __LIBRARY_MANIFEST__: JSON.stringify(manifest) },
  logLevel: 'warning',
})
const dist = join(root, 'packages/ui/dist')
if (!existsSync(join(dist, 'fonts.css'))) throw new Error('library: нет packages/ui/dist — сначала npm run ui')
copyFileSync(join(dist, 'fonts.css'), join(site, 'fonts.css'))
cpSync(join(dist, 'fonts'), join(site, 'fonts'), { recursive: true })
copyFileSync(join(root, 'tokens/tokens.css'), join(site, 'tokens.css'))
copyFileSync(join(root, 'components/components.css'), join(site, 'components.css'))
copyFileSync(join(root, 'library/library.css'), join(site, 'library.css'))
copyFileSync(join(root, 'library/index.html'), join(site, 'index.html'))
writeFileSync(join(site, '.nojekyll'), '')
writeFileSync(join(site, 'favicon.svg'), favicon())
const images = [...icons.apps, ...icons.plates, ...icons.tray.flatMap((t) => t.items), ...brand.logos, ...brand.art]
for (const img of images) for (const f of [img.file, img.file2x].filter(Boolean)) {
  mkdirSync(dirname(join(site, f)), { recursive: true })
  copyFileSync(join(root, f), join(site, f))
}
writeFileSync(namesFile, namesText)
writeFileSync(join(site, 'NAMES.md'), namesText)
console.log(`library: site/ — ${catalog.TABS.length} вкладок, ${count} образцов (${rel('site/index.html')}); library/NAMES.md`)
