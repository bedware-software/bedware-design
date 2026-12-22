// Красная голая кнопка (Вече #204, «Снять» в карточке Поляны): в покое красный текст без рамки и заливки;
// наведение, фокус с клавиатуры и нажатие — красная пластина с кромкой, как у danger. Наведение — только
// внутри @media (hover: hover): на телефоне после касания пластина не залипает. Тихая красная — без изменений.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Button } from '../src/Button'

const root = (() => {
  let dir = dirname(fileURLToPath(import.meta.url))
  while (!existsSync(join(dir, 'components/components.css'))) {
    const up = dirname(dir)
    if (up === dir) throw new Error('не найден корень bedware-design')
    dir = up
  }
  return dir
})()
const css = readFileSync(join(root, 'components/components.css'), 'utf8').replace(/\r\n/g, '\n')

/** Правила вида «селектор { тело }» с указанием, лежат ли они внутри @media (hover: hover). */
function rules(text: string) {
  const out: { selector: string; body: string; hoverMedia: boolean }[] = []
  const src = text.replace(/\/\*[\s\S]*?\*\//g, '')
  const walk = (chunk: string, hoverMedia: boolean) => {
    let i = 0
    while (i < chunk.length) {
      const open = chunk.indexOf('{', i)
      if (open < 0) break
      const head = chunk.slice(i, open).trim()
      let depth = 1, j = open + 1
      while (j < chunk.length && depth) { if (chunk[j] === '{') depth++; else if (chunk[j] === '}') depth--; j++ }
      const body = chunk.slice(open + 1, j - 1)
      if (head.startsWith('@media')) walk(body, hoverMedia || /\(\s*hover\s*:\s*hover\s*\)/.test(head))
      else if (!head.startsWith('@')) out.push({ selector: head, body: body.trim(), hoverMedia })
      i = j
    }
  }
  walk(src, false)
  return out
}
const all = rules(css)
const find = (sel: string) => all.filter((r) => r.selector.split(',').map((s) => s.trim()).includes(sel))

test('Button variant="danger-bare" — свой класс, без ghost', () => {
  const html = renderToStaticMarkup(h(Button, { variant: 'danger-bare' }, 'Снять'))
  assert.match(html, /class="bw-btn bw-btn--danger-bare"/)
  const sm = renderToStaticMarkup(h(Button, { variant: 'danger-bare', size: 'sm' }, 'Снять'))
  assert.match(sm, /class="bw-btn bw-btn--danger-bare bw-btn--sm"/)
})

test('danger-bare в покое: красный текст, без рамки и заливки', () => {
  const [base] = find('.bw-btn--danger-bare')
  assert.ok(base, 'нет правила .bw-btn--danger-bare')
  assert.match(base.body, /color:\s*var\(--bw-error\)/)
  assert.doesNotMatch(base.body, /background|border-color|box-shadow/)
  const before = find('.bw-btn--danger-bare::before')
  assert.ok(before.every((r) => !/background|box-shadow/.test(r.body)), 'в покое ::before без заливки')
})

test('danger-bare: наведение, фокус и нажатие — пластина error с кромкой error-edge и текстом on-error', () => {
  for (const state of [':hover', ':focus-visible', ':active']) {
    const text = find(`.bw-btn--danger-bare${state}`)
    const plate = find(`.bw-btn--danger-bare${state}::before`)
    assert.ok(text.some((r) => /color:\s*var\(--bw-on-error\)/.test(r.body)), `${state}: текст on-error`)
    assert.ok(plate.some((r) => /background:\s*var\(--bw-error\)/.test(r.body) && /var\(--bw-error-edge\)/.test(r.body)), `${state}: пластина error с кромкой`)
  }
})

test('danger-bare: наведение только при (hover: hover) — на телефоне не залипает', () => {
  const hover = all.filter((r) => /\.bw-btn--danger-bare:hover/.test(r.selector))
  assert.ok(hover.length >= 2)
  for (const r of hover) assert.ok(r.hoverMedia, `${r.selector} вне @media (hover: hover)`)
})

test('тихая красная не изменилась', () => {
  assert.equal(renderToStaticMarkup(h(Button, { variant: 'quiet-danger' }, 'Удалить')).match(/class="([^"]+)"/)?.[1], 'bw-btn bw-btn--ghost bw-btn--quiet-danger')
  const q = all.filter((r) => r.selector.includes('quiet-danger')).map((r) => `${r.selector} { ${r.body} }`)
  assert.deepEqual(q, [
    '.bw-btn--quiet-danger:hover { color: var(--bw-error); }',
    '.bw-btn--quiet-danger:hover::before { background: color-mix(in srgb, var(--bw-error) 15%, transparent); }',
    '.bw-btn--quiet-danger:active::before { background: color-mix(in srgb, var(--bw-error) 25%, transparent); }',
  ])
})
