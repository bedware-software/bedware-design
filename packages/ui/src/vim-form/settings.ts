// Окно настроек в два места (Вече #85): список разделов и открытый раздел. Сначала было написано
// в Vimperium (SettingsDialog.tsx), потом копией перенесено в Runwa (settings-vim.tsx); здесь —
// одно на оба приложения. Этот файл — раскладки и чистые функции; хук — useVimSettingsKeys.ts,
// вид — VimSettings.tsx.
//
// Список разделов: у каждого раздела буква из его имени (General g, Extensions x), набрать её —
// войти в раздел; ↓/↑ (и J/K) листают разделы, Enter (→, Tab, Space) входит в показанный.
// Строчные буквы в списке ничем не заняты: это буквы разделов. Esc в списке закрывает окно.
//
// Раздел: j/k, Ctrl+D/U, gg/G прокручивают его, как страницу; ↓/↑ и Tab водят курсор по настройкам
// на экране, у которых метки (только на видимых, поэтому по одной букве); h/l меняют ту, что под
// курсором. Esc возвращает в список.

import { hintAlphabet, hintLabels } from './hints'
import type { VimKeymap } from './keys'
import { createVimKeymap, vimFormKeymap, type VimKeyBinding } from './keymap'

/** Где сейчас клавиши: в списке разделов или в открытом разделе. */
export type VimSettingsZone = 'list' | 'section'

/** Раздел настроек: id — что получает приложение, name — откуда берётся его буква. */
export interface VimSettingsSection {
  id: string
  name: string
}

/** Клавиши раздела поверх раскладки формы: j/k и страничные клавиши прокручивают, а не водят курсор
 *  (курсор остаётся на ↓/↑ и Tab). */
export const VIM_SETTINGS_SCROLL_BINDINGS: readonly VimKeyBinding[] = [
  { keys: 'j', command: 'scroll-down' },
  { keys: 'k', command: 'scroll-up' },
  { keys: '<C-d>', command: 'scroll-half-down' },
  { keys: '<C-u>', command: 'scroll-half-up' },
  { keys: 'gg', command: 'scroll-top' },
  { keys: 'G', command: 'scroll-bottom' },
]

/** Клавиши списка разделов. Строчных букв нет: они — буквы разделов. */
export const VIM_SETTINGS_LIST_BINDINGS: readonly VimKeyBinding[] = [
  { keys: '<Down>', command: 'section-next' },
  { keys: '<Up>', command: 'section-prev' },
  { keys: 'J', command: 'section-next' },
  { keys: 'K', command: 'section-prev' },
  { keys: '<CR>', command: 'section-open' },
  { keys: '<Right>', command: 'section-open' },
  { keys: '<Tab>', command: 'section-open' },
  { keys: '<Space>', command: 'section-open' },
  { keys: '?', command: 'help' },
]

/** Что делают команды списка — для таблицы клавиш. */
export const VIM_SETTINGS_LIST_COMMAND_LABELS: Readonly<Record<string, string>> = {
  'section-next': 'Next section',
  'section-prev': 'Previous section',
  'section-open': 'Into the section',
  help: 'All the keys',
}

/**
 * Раскладка раздела: раскладка формы ({@link vimFormKeymap}) с прокруткой на j/k, Ctrl+D/U, gg/G.
 * `omit`, `extra` и `base` — как у vimFormKeymap; `extra` идут первыми и выигрывают столкновения.
 */
export function vimSettingsSectionKeymap({ omit, extra = [], base }: {
  omit?: readonly string[]
  extra?: readonly VimKeyBinding[]
  base?: VimKeymap
} = {}): VimKeymap {
  return vimFormKeymap({ omit, extra: [...extra, ...VIM_SETTINGS_SCROLL_BINDINGS], base })
}

/**
 * Раскладка списка разделов: {@link VIM_SETTINGS_LIST_BINDINGS} и свои привязки приложения
 * (`extra`, первыми: ZZ, Ctrl+S, `/`). Строчная буква в `extra` уходит из букв разделов.
 */
export function vimSettingsListKeymap({ omit = [], extra = [], base }: {
  omit?: readonly string[]
  extra?: readonly VimKeyBinding[]
  base?: VimKeymap
} = {}): VimKeymap {
  const skip = new Set(omit)
  return createVimKeymap([...extra, ...VIM_SETTINGS_LIST_BINDINGS.filter((b) => !skip.has(b.command))], base)
}

/** Раздел по умолчанию: форма без поиска и без копирования из строки (так в Runwa). */
export const DEFAULT_VIM_SETTINGS_SECTION_KEYMAP: VimKeymap = vimSettingsSectionKeymap({ omit: ['filter', 'row-copy'] })

/** Список разделов по умолчанию. */
export const DEFAULT_VIM_SETTINGS_LIST_KEYMAP: VimKeymap = vimSettingsListKeymap()

/** Буквы разделов по их именам — из букв, свободных в раскладке списка. Не зависят от того, какой
 *  раздел открыт: у раздела одна и та же буква. */
export function vimSettingsSectionLabels(sections: readonly VimSettingsSection[], listKeymap: VimKeymap): string[] {
  return hintLabels(sections.map((section) => section.name), hintAlphabet(listKeymap))
}

/** Раздел на `delta` от `current` по кругу; если `current` нет в списке — от первого. */
export function stepVimSettingsSection(sections: readonly VimSettingsSection[], current: string, delta: number): string | undefined {
  const n = sections.length
  if (n === 0) return undefined
  const at = Math.max(0, sections.findIndex((section) => section.id === current))
  return sections[(((at + delta) % n) + n) % n].id
}
