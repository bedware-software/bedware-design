// Вход для Node: то, что нужно сборщику библиотеки для проверки полноты и списка имён (tools/build-library.mjs).
export * as ui from '../packages/ui/src'
export * as vimForm from '../packages/ui/src/vim-form'
export { stories } from '../packages/ui/demo/stories'
export * as catalog from './catalog'
export { sections } from './entries'

// Дымовая проверка: каждый образец отрисовывается без ошибок (статично, без браузера).
import { createElement, Fragment } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SampleBody, stories as all } from '../packages/ui/demo/stories'
export function renderAll(): string[] {
  const failed: string[] = []
  for (const story of all) for (const sample of story.samples) {
    try {
      const body = createElement(SampleBody, { sample })
      renderToStaticMarkup(story.wrap && !sample.live ? createElement(Fragment, null, story.wrap([createElement(Fragment, { key: sample.id }, body)])) : body)
    } catch (e) { failed.push(`${story.name}.${sample.id}: ${(e as Error).message}`) }
  }
  return failed
}
