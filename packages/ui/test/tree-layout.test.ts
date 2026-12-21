// Строки дерева не сжимаются (Вече #178, находка Vimperium #176): .bw-tree — колонка flex, и в дереве,
// ограниченном по высоте (сайдбар, который сам прокручивается), строки по умолчанию ужимались — 32px → 24px,
// New Tab → 19px. Тест рисует дерево всех трёх размеров в низкой (120px) и в свободной рамке, измеряет его
// в безголовом Chromium и сверяет высоты. Без браузера тест пропускается (путь к нему — переменная BW_CHROME).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createElement as h, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TreeDrop, TreeEmpty, TreeGroup, TreeList, TreeNewRow, TreeRow, TreeSection } from '../src/Tree'

const root = (() => {
  let dir = dirname(fileURLToPath(import.meta.url))
  while (!existsSync(join(dir, 'components/components.css'))) {
    const up = dirname(dir)
    if (up === dir) throw new Error('не найден корень bedware-design')
    dir = up
  }
  return dir
})()

/** Chromium для измерения: BW_CHROME, браузеры Playwright, установленный Chrome. */
function findChrome(): string | undefined {
  if (process.env.BW_CHROME) return process.env.BW_CHROME
  const caches = [
    join(homedir(), 'Library/Caches/ms-playwright'),
    join(homedir(), '.cache/ms-playwright'),
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'ms-playwright'),
  ].filter((d): d is string => !!d && existsSync(d))
  for (const cache of caches) {
    for (const dir of readdirSync(cache).filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d)).sort().reverse()) {
      for (const sub of readdirSync(join(cache, dir))) {
        for (const exe of ['chrome-headless-shell', 'chrome-headless-shell.exe', 'chrome', 'chrome.exe', 'Chromium.app/Contents/MacOS/Chromium']) {
          if (existsSync(join(cache, dir, sub, exe))) return join(cache, dir, sub, exe)
        }
      }
    }
  }
  return [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].find((p) => existsSync(p))
}

const SIZES = [
  { name: 'обычный', props: {}, row: 32, empty: 32 },
  { name: 'lg', props: { size: 'lg' as const }, row: 40, empty: 32 },
  { name: 'compact', props: { density: 'compact' as const }, row: 24, empty: 24 },
]

const icon = h('svg', { width: 16, height: 16 })
function tree(props: object, style: object): ReactNode {
  return h(TreeList, { gutter: 33, ...props, style: { width: 280, ...style } },
    h(TreeRow, { rowKey: 'a', icon }, 'Inbox — mail'),
    h(TreeGroup, { name: 'Работа', count: 3, color: '#5681B8', expanded: true, rowKey: 's' },
      h(TreeRow, { rowKey: 'd', icon, current: true }, 'bedware-design — GitHub'),
      h(TreeDrop),
      h(TreeRow, { rowKey: 'f', icon }, 'Coolify'),
      h(TreeEmpty, null, 'Drop tabs here')),
    h(TreeGroup, { name: 'Чтение', count: 4, color: '#7FB87F', rowKey: 'h' }),
    h(TreeRow, { rowKey: 'j', icon, shown: true }, 'YouTube'),
    h(TreeSection, { title: 'Archive', count: 2, expanded: true },
      h(TreeRow, { icon, muted: true }, 'Старое'),
      h(TreeEmpty, null, 'Every reading is in a group')),
    h(TreeEmpty, null, 'Пусто'),
    h(TreeNewRow, { icon, keys: ['Ctrl', 'T'] }, 'New Tab'))
}

interface Box { cls: string; top: number; height: number; kids: { top: number; height: number }[] }
interface Measured { client: number; scroll: number; boxes: Box[] }

// Скрипт страницы: для каждого дерева — высота окна, высота содержимого и каждый узел дерева с детьми.
const MEASURE = `
const out = [...document.querySelectorAll('.bw-tree')].map((t) => {
  const r = (el) => { const b = el.getBoundingClientRect(); return { top: +b.top.toFixed(2), height: +b.height.toFixed(2) } };
  const boxes = [...t.querySelectorAll('*')].filter((el) => el.matches('.bw-tree-row, .bw-tree-group, .bw-tree-group__kids, .bw-tree-section, .bw-tree-section__kids, .bw-tree-drop'))
    .concat(t).map((el) => ({ cls: el.className.baseVal ?? el.className, ...r(el), kids: el.matches('.bw-tree-row') ? [] : [...el.children].map(r) }));
  return { client: t.clientHeight, scroll: t.scrollHeight, boxes };
});
document.getElementById('out').textContent = JSON.stringify(out);`

function measure(chrome: string, style: object): Measured[] {
  const css = readFileSync(join(root, 'tokens/tokens.css'), 'utf8') + readFileSync(join(root, 'components/components.css'), 'utf8')
  const body = SIZES.map((s) => renderToStaticMarkup(h('div', { style: { marginBottom: 16 } }, tree(s.props, style)))).join('')
  const dir = mkdtempSync(join(tmpdir(), 'bw-tree-'))
  try {
    const file = join(dir, 'tree.html')
    writeFileSync(file, `<!doctype html><html data-theme="dark"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}<pre id="out"></pre><script>${MEASURE}</script></body></html>`)
    const dom = execFileSync(chrome, ['--headless', '--disable-gpu', '--no-sandbox', `--user-data-dir=${join(dir, 'profile')}`, '--dump-dom', pathToFileURL(file).href],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60_000 })
    const m = /<pre id="out">([^<]*)<\/pre>/.exec(dom)
    assert.ok(m && m[1], 'Chromium не вернул измерения')
    return JSON.parse(m[1].replaceAll('&quot;', '"').replaceAll('&amp;', '&'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function check(t: Measured, size: typeof SIZES[number], where: string) {
  for (const b of t.boxes) {
    const what = `${where}, ${size.name}: ${b.cls.split(' ').filter(Boolean).join('.')}`
    if (b.cls.includes('bw-tree-drop')) assert.equal(b.height, 0, `${what} — высота ${b.height}, а не 0`)
    else if (b.cls.includes('bw-tree-empty')) assert.equal(b.height, size.empty, `${what} — высота ${b.height}, а не ${size.empty}`)
    else if (b.cls.includes('bw-tree-row')) assert.equal(b.height, size.row, `${what} — высота ${b.height}, а не ${size.row}`)
    // обёртка (дерево, группа, раздел) — дети друг за другом, не наезжают и все вмещаются (у дерева в низкой рамке — прокрутка)
    for (let i = 1; i < b.kids.length; i++) {
      const prev = b.kids[i - 1]
      assert.ok(b.kids[i].top >= prev.top + prev.height - 0.01, `${what} — ребёнок ${i} наезжает на предыдущего`)
    }
    if (!b.cls.split(' ').includes('bw-tree') && b.kids.length) {
      const sum = b.kids.reduce((s, k) => s + k.height, 0)
      assert.ok(Math.abs(b.height - sum) < 0.01, `${what} — высота ${b.height}, а у детей вместе ${sum}`)
    }
  }
}

const chrome = findChrome()

test('дерево: строки держат высоту в низком дереве, которое прокручивается', { skip: !chrome && 'нет Chromium (BW_CHROME)' }, () => {
  const low = measure(chrome!, { height: 120, overflow: 'auto' })
  const free = measure(chrome!, {})
  SIZES.forEach((size, i) => {
    check(free[i], size, 'свободное')
    check(low[i], size, 'низкое')
    assert.equal(low[i].client, 120, `низкое, ${size.name}: окно ${low[i].client}px, а не 120`)
    assert.equal(low[i].scroll, free[i].client, `низкое, ${size.name}: содержимое ${low[i].scroll}px, а без рамки — ${free[i].client}px`)
    assert.deepEqual(low[i].boxes.map((b) => b.height).slice(0, -1), free[i].boxes.map((b) => b.height).slice(0, -1), `низкое, ${size.name}: высоты не как у свободного`)
  })
})
