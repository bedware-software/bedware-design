// Тесты пакета: каждый test/*.test.ts собирается esbuild в один файл и запускается встроенным раннером
// node:test. DOM в node нет: вёрстку (tree-layout) меряет безголовый Chromium, без него тест пропускается.
// Запуск: npm test -w @bedware/ui.
import { execFileSync } from 'node:child_process'
import { readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const here = dirname(fileURLToPath(import.meta.url))
// Рядом с пакетом, чтобы собранное нашло react в node_modules.
const out = join(here, '.out')
rmSync(out, { recursive: true, force: true })
try {
  const files = readdirSync(here).filter((f) => f.endsWith('.test.ts'))
  await build({
    entryPoints: files.map((f) => join(here, f)),
    outdir: out,
    outExtension: { '.js': '.mjs' },
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    external: ['react', 'react-dom'],
    logLevel: 'warning',
  })
  execFileSync(process.execPath, ['--test', ...files.map((f) => join(out, f.replace(/\.ts$/, '.mjs')))], { stdio: 'inherit' })
} finally {
  rmSync(out, { recursive: true, force: true })
}
