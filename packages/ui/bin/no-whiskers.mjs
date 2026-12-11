#!/usr/bin/env node
// bw-no-whiskers — проверка «усов» в приложении (DECISIONS.md bedware-design, «Усы запрещены», 2026-12-11).
// Собирается в dist/bin/no-whiskers.mjs (npm run ui). В приложении, где стоит @bedware/ui:
//   npx bw-no-whiskers                 — проверить src/ (или папку проекта, если src/ нет)
//   npx bw-no-whiskers app/src styles  — свои папки и файлы
// Смотрит CSS (.css .scss), <style> и классы в .html .astro .vue .svelte, классы Tailwind в .tsx .jsx .ts .js.
// Стили и токены пакета учитываются как контекст: скругление приложения у .bw-* с полосой тоже найдётся.
// Код выхода 1, если усы есть.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WHISKERS_RULE, checkSources, formatWhisker } from '../src/lint/whiskers.ts'

const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'out', 'release', 'coverage', '.git', '.astro', '.next', '.svelte-kit', '.vite', '.turbo', '.cache'])
const EXT = /\.(css|scss|pcss|postcss|html?|astro|vue|svelte|tsx|jsx|ts|js|mjs|cjs)$/i

const args = process.argv.slice(2)
if (args.includes('-h') || args.includes('--help')) {
  console.log('bw-no-whiskers [папки и файлы…]\n\n' + WHISKERS_RULE)
  process.exit(0)
}
const roots = args.length ? args : [existsSync('src') ? 'src' : '.']

const files = []
const walk = (p) => {
  const st = statSync(p)
  if (st.isDirectory()) {
    for (const name of readdirSync(p)) {
      if (SKIP_DIRS.has(name) || (name.startsWith('.') && name !== '.')) continue
      walk(join(p, name))
    }
  } else if (EXT.test(p) && !/\.(min|d)\.[a-z]+$/i.test(p)) {
    files.push({ file: relative(process.cwd(), p).replaceAll('\\', '/'), text: readFileSync(p, 'utf8') })
  }
}
for (const r of roots) {
  if (!existsSync(r)) { console.error(`bw-no-whiskers: нет такого пути: ${r}`); process.exit(2) }
  walk(r)
}

// Контекст — стили и токены самого пакета (лежат рядом: dist/bin → dist).
const dist = join(dirname(fileURLToPath(import.meta.url)), '..')
const context = ['tokens.css', 'styles.css']
  .map((n) => join(dist, n))
  .filter((p) => existsSync(p))
  .map((p) => ({ file: '@bedware/ui/' + p.split(/[\\/]/).pop(), text: readFileSync(p, 'utf8') }))
  // в самом репозитории дизайн-системы dist/styles.css — копия components.css: второй раз не берём
  .filter((c) => !files.some((f) => f.text === c.text))

const found = checkSources(files, context)
if (!found.length) {
  console.log(`bw-no-whiskers: усов нет (${files.length} файлов)`)
  process.exit(0)
}
console.error(found.map(formatWhisker).join('\n\n'))
console.error(`\nbw-no-whiskers: усы — ${found.length}. ${WHISKERS_RULE}`)
process.exit(1)
