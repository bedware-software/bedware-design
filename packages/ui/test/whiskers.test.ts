// «Усы» (DECISIONS.md, 2026-12-11): полоса с одного края, загнутая по скруглению, запрещена.
// Здесь — случаи, на которых проверка обязана падать (три настоящих случая из Поляны), разрешённое,
// и прогон по всему CSS дизайн-системы: если в components.css появятся усы, тесты пакета упадут.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { checkSources, findWhiskers, findWhiskersInClasses, formatWhisker } from '../src/lint/whiskers'

const TOKENS = ':root { --r: 8px; --bw-radius-plate: 2px; --bw-radius-lg: 8px; }\n'
const hits = (css: string) => findWhiskers(TOKENS + css).map((w) => `${w.selector} ${w.side}`)

test('усы: рамка с одного края и скругление в одном правиле', () => {
  assert.deepEqual(hits('.card { border-left: 3px solid red; border-radius: 8px; }'), ['.card left'])
  assert.deepEqual(hits('.card { border-top: 3px solid red; border-radius: var(--bw-radius-lg); }'), ['.card top'])
  assert.deepEqual(hits('.card { border-inline-start: 2px solid red; border-radius: 6px; }'), ['.card left'])
  assert.deepEqual(hits('.card { border-width: 0 0 0 3px; border-style: solid; border-radius: 4px; }'), ['.card left'])
})

test('усы: полоса в состоянии, скругление в основном правиле (Поляна 6c5fe1d, 1c44e96, #133)', () => {
  // тон карточки: border-left у .pl-item, цвет — в состояниях
  assert.deepEqual(hits('.pl-item { border-left: 3px solid gray; border-radius: var(--bw-radius-lg); }\n.pl-item.is-bad { border-left-color: red; }'),
    ['.pl-item left', '.pl-item.is-bad left'])
  // выделение карточки внутренней тенью
  assert.deepEqual(hits('.pl-tcard { border-radius: var(--bw-radius-lg); }\n.pl-tcard.is-sel { box-shadow: inset 3px 0 0 yellow; }'), ['.pl-tcard.is-sel left'])
  // выделенная строка окна поиска
  assert.deepEqual(hits('.pl-pal__it { border: 0; border-left: 2px solid transparent; border-radius: 4px; }\n.pl-pal__it.is-at { border-left-color: yellow; }'),
    ['.pl-pal__it.is-at left'])
  // внутри @media и вложенности
  assert.deepEqual(hits('@media (min-width: 1px) { .a { border-radius: 8px; & .b { color: red } } }\n.a:hover { box-shadow: inset 0 -2px 0 red; }'), ['.a:hover bottom'])
})

test('усы: скругление от уточнения того же элемента', () => {
  assert.deepEqual(hits('.row { border-left: 3px solid red; }\n.row.is-card { border-radius: 8px; }'), ['.row left'])
})

test('не усы: прямая полоса, острые углы, обводка целиком, размытая тень', () => {
  assert.deepEqual(hits('.n { border-left: 3px solid red; }'), [])
  assert.deepEqual(hits('.n { border-left: 3px solid red; border-radius: 0 8px 8px 0; }'), []) // углы со стороны полосы острые
  assert.deepEqual(hits('.n { border-radius: 8px; }\n.n.is-sel { border-left: 3px solid red; border-radius: 0; }'), [])
  assert.deepEqual(hits('.n { border: 1px solid red; border-radius: 8px; }'), [])
  assert.deepEqual(hits('.n { border: 1px solid red; border-left: 1px solid red; border-radius: 8px; }'), [])
  assert.deepEqual(hits('.n { border-radius: 8px; box-shadow: inset 0 0 0 1px red, 0 4px 12px black; }'), [])
  assert.deepEqual(hits('.n { border-radius: 8px; box-shadow: inset 0 -2px 8px black; }'), [])
  assert.deepEqual(hits('.n { border-left: none; border-radius: 8px; }'), [])
  assert.deepEqual(hits('.a { border-radius: 8px; }\n.b { border-left: 3px solid red; }'), []) // разные элементы
  assert.deepEqual(hits('.a--x { border-radius: 8px; }\n.a--y { border-left: 3px solid red; }'), [])
  assert.deepEqual(hits('.u { border-left: 1px solid red; border-right: 1px solid red; border-bottom: 1px solid red; border-radius: 0 0 8px 8px; }'), []) // «П» без верха
  // край возвращает ту же рамку (Поляна, .pl-write__card): целая рамка, не полоса
  assert.deepEqual(hits('.w { border: 1px solid gray; border-bottom: 0; border-radius: 8px 8px 0 0; }\n@media (min-width: 761px) { .w { border-bottom: 1px solid gray; border-radius: 8px; } }'), [])
  assert.deepEqual(hits('.w { border: 1px solid gray; border-radius: 8px; }\n.w.on { border-bottom: 1px solid red; }'), ['.w.on bottom'])
  assert.deepEqual(hits('.a > span { border-radius: 8px; }\n.b > span { box-shadow: inset 0 -2px 0 red; }'), []) // разные родители
})

test('не усы: кромка пластины и полоса фокуса поля на углах 2px (radius-plate)', () => {
  assert.deepEqual(hits('.btn { border-radius: 6px; }\n.btn--primary { border-radius: var(--bw-radius-plate); }\n.btn::before { border-radius: inherit; }\n.btn--primary::before { box-shadow: inset 0 -3px 0 olive; }'), [])
  assert.deepEqual(hits('.sel { border-radius: var(--bw-radius-plate); }\n.sel:focus-visible { box-shadow: inset 0 -2px 0 yellow; }'), [])
  // а на 6px — уже усы, в том числе через inherit у псевдоэлемента
  assert.deepEqual(hits('.btn { border-radius: 6px; }\n.btn::before { border-radius: inherit; }\n.btn--bare::before { box-shadow: inset 0 -3px 0 olive; }'), ['.btn--bare::before bottom'])
})

test('классы Tailwind', () => {
  const tw = (src: string) => findWhiskersInClasses(src).map((w) => w.edge)
  assert.deepEqual(tw('<div className="border-l-2 border-primary rounded-lg p-2">'), ['border-l-2'])
  assert.deepEqual(tw('<div className="rounded-md data-[on]:border-l-4">'), ['border-l-4'])
  assert.deepEqual(tw("cn('rounded-lg', on && 'shadow-[inset_3px_0_0_var(--bw-plate)]')"), []) // разные строки — не видно, не ругаемся
  assert.deepEqual(tw('<div class="rounded-lg shadow-[inset_3px_0_0_var(--bw-plate)]">'), ['shadow-[inset_3px_0_0_var(--bw-plate)]'])
  assert.deepEqual(tw('<div className="border border-l rounded-lg">'), [])
  assert.deepEqual(tw('<div className="border-l-2 rounded-r-lg">'), [])
  assert.deepEqual(tw('<div className="border-l-2 rounded-none">'), [])
  assert.deepEqual(tw('<div className="border-l-0 rounded-lg">'), [])
  assert.deepEqual(tw('<div className="h-1.5 rounded-b border-x border-b">'), []) // «П» без верха
  assert.deepEqual(tw('<div className="border-b rounded-lg">'), ['border-b'])
})

test('приложение и стили пакета вместе: скругление приложения у .bw-* с полосой', () => {
  const pkg = { file: '@bedware/ui/styles.css', text: '.bw-menu__item[data-active] { box-shadow: inset 3px 0 0 yellow; }' }
  const app = { file: 'src/app.css', text: '.bw-menu__item { border-radius: 6px; }' }
  assert.equal(checkSources([app], [pkg]).length, 1)
  assert.equal(checkSources([], [pkg]).length, 0) // только пакет — не про приложение
})

// ---------- весь CSS дизайн-системы ----------

const root = (() => {
  let dir = dirname(fileURLToPath(import.meta.url))
  while (!existsSync(join(dir, 'components/components.css'))) {
    const up = dirname(dir)
    if (up === dir) throw new Error('не найден корень bedware-design')
    dir = up
  }
  return dir
})()

/** CSS дизайн-системы. Страницы истории выбора (header.html, tree.html…) не проверяем: в них нарочно лежат отклонённые варианты. */
const DESIGN_SYSTEM = ['tokens/tokens.css', 'components/components.css', 'library/library.css', 'ui.html', 'system.html']

test('в CSS дизайн-системы усов нет', () => {
  const files = DESIGN_SYSTEM.map((f) => ({ file: f, text: readFileSync(join(root, f), 'utf8') }))
  const found = checkSources(files)
  assert.equal(found.length, 0, '\n' + found.map(formatWhisker).join('\n\n'))
})
