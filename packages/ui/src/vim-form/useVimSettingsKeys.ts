// Клавиши Vim окна настроек в два места: список разделов и открытый раздел (см. settings.ts).
// Обвязка поверх useVimForm, useVimFormHints и useVimFormMode, как useVimFormKeys, но с местом
// (`zone`): в списке своя раскладка и буквы разделов, в разделе — раскладка формы с прокруткой
// и метки на видимых настройках.

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { useVimForm, useVimFormLabelCount, type VimFormController, type VimFormLabelMode, type VimFormWarn } from './form'
import { hintIndex, useVimFormHints, withHints } from './hints'
import type { VimKeymap } from './keys'
import { useVimFormMode, type KeySequenceOptions, type VimMode } from './mode'
import {
  DEFAULT_VIM_SETTINGS_LIST_KEYMAP, DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, stepVimSettingsSection, vimSettingsSectionLabels,
  type VimSettingsSection, type VimSettingsZone,
} from './settings'

export interface VimSettingsKeysOptions extends KeySequenceOptions {
  /** Выключает клавиши целиком (настройка приложения или Vim ещё не готов): обычная форма, с Tab. */
  enabled?: boolean
  /** Окно, с которого читаются клавиши. По умолчанию `window`. */
  win?: Window | null
  /** Показано ли окно настроек — для того, что остаётся смонтированным, пока закрыто. */
  open?: boolean
  /** Корень формы раздела: в нём ищутся `[data-vim-item]`. */
  root: HTMLElement | null
  /** То, что прокручивает раздел (`position: relative`). Нажатие мышью в нём переводит клавиши в раздел. */
  scrollRoot: HTMLElement | null
  /** Разделы в порядке боковой панели, сверху вниз. */
  sections: readonly VimSettingsSection[]
  /** id открытого раздела. */
  current: string
  /** Открыть раздел (буква, J/K, ↓/↑ в списке). */
  onSection: (id: string) => void
  /** Где клавиши при каждом открытии окна (`open` → true). По умолчанию 'list'; окно, открытое ради
   *  раздела (About из меню, ссылка), — 'section', или `setZone('section')` после открытия. */
  initialZone?: VimSettingsZone
  /** Раскладка раздела; по умолчанию DEFAULT_VIM_SETTINGS_SECTION_KEYMAP. */
  keymap?: VimKeymap
  /** Раскладка списка; по умолчанию DEFAULT_VIM_SETTINGS_LIST_KEYMAP. */
  listKeymap?: VimKeymap
  /** Какие настройки раздела с метками; по умолчанию 'visible' — только на экране, по букве. */
  labels?: VimFormLabelMode
  /** Команда, которую хук сам не выполняет (save, discard, filter, свои). true — принята;
   *  иначе в разделе её получает форма. Вызывается и для section-next / section-prev, до хука. */
  onCommand?: (command: string, zone: VimSettingsZone) => boolean | void
  /** Esc для своих слоёв приложения (результаты поиска, предупреждение о несохранённом): зовётся
   *  после открытого списка и таблицы клавиш, до «раздел → список». true — Esc принят. */
  escapeFirst?: (zone: VimSettingsZone) => boolean
  /** Esc в списке, когда закрывать больше нечего: обычно закрыть окно. */
  onEscape?: () => void
  /** true — Esc в текстовом поле только выходит из поля (в COMMAND). */
  escapeLeavesField?: boolean
  /** true, пока клавиши принадлежат самой форме (идёт запись сочетания). */
  passThrough?: () => boolean
  /** Поле поиска приложения: фокус в нём — INSERT (как у useVimFormMode). */
  box?: RefObject<HTMLInputElement | null>
  warn?: VimFormWarn
}

export interface VimSettingsKeys {
  form: VimFormController
  /** null, пока клавиши выключены. */
  mode: VimMode | null
  pending: string
  zone: VimSettingsZone
  /** Сменить место (обычный setState, ссылка постоянная). Перед `form.requestCursor` оберните во
   *  flushSync: выключенная форма отдаёт элементу фокус вместо курсора. */
  setZone: (zone: VimSettingsZone) => void
  /** Метки настроек раздела (VimFormLabels); пусто, пока клавиши в списке. */
  labels: string[]
  /** Буква каждого раздела, в порядке `sections`. */
  sectionLabels: string[]
  /** Раскладка текущего места без меток — для подсказок; null, пока клавиши выключены. */
  keymap: VimKeymap | null
  sectionKeymap: VimKeymap
  listKeymap: VimKeymap
  helpOpen: boolean
  setHelpOpen: (open: boolean) => void
  /** Для поля поиска (`box`), как у useVimFormMode. */
  onBoxFocus: () => void
  onBoxBlur: () => void
}

const SCROLL_TO_CURSOR: Readonly<Record<string, string>> = { 'scroll-down': 'cursor-down', 'scroll-up': 'cursor-up' }

/**
 * Клавиши Vim окна настроек. В списке: буква раздела — войти в него, section-next / section-prev —
 * листать по кругу, section-open — войти. В разделе: метка — к настройке, остальное — форме; пока
 * открыт выпадающий список, j/k шагают по нему. J/K листают разделы в обоих местах.
 * Esc: (из поля, с escapeLeavesField, — только выход) → открытый список → таблица клавиш →
 * `escapeFirst` → раздел → список → `onEscape`.
 */
export function useVimSettingsKeys({
  enabled = true, win = typeof window === 'undefined' ? null : window, open = true,
  root, scrollRoot, sections, current, onSection, initialZone = 'list',
  keymap: sectionKeymap = DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, listKeymap = DEFAULT_VIM_SETTINGS_LIST_KEYMAP,
  labels: labelMode = 'visible', onCommand, escapeFirst, onEscape, escapeLeavesField = false, passThrough, box, warn,
  repeatable, countable,
}: VimSettingsKeysOptions): VimSettingsKeys {
  const [zone, setZoneState] = useState<VimSettingsZone>(initialZone)
  // Каждое открытие начинается с initialZone. Во время отрисовки, а не в эффекте: эффект
  // приложения, который открыл окно ради раздела и сказал setZone('section'), идёт после.
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setZoneState(initialZone)
  }
  const inList = zone === 'list'

  const form = useVimForm({ enabled: enabled && !inList, root, scrollRoot, resetKey: current, labels: labelMode, warn })
  const labelCount = useVimFormLabelCount(form)
  const hints = useVimFormHints(enabled ? sectionKeymap : null, labelCount)

  const names = sections.map((section) => section.name).join('\u0000')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sectionLabels = useMemo(() => vimSettingsSectionLabels(sections, listKeymap), [names, listKeymap])
  const listHinted = useMemo(() => withHints(listKeymap, sectionLabels), [listKeymap, sectionLabels])

  const [helpOpen, setHelpOpen] = useState(false)
  const helpOpenRef = useRef(helpOpen)
  helpOpenRef.current = helpOpen
  // Клавиши читаются в обработчиках окна: всё, что они трогают, — свежее, через ref.
  const live = useRef({ zone, sections, current, onSection, onCommand, escapeFirst, onEscape })
  live.current = { zone, sections, current, onSection, onCommand, escapeFirst, onEscape }

  const setZone = setZoneState

  // Нажатие мышью в разделе — клавиши туда же.
  useEffect(() => {
    if (!scrollRoot) return
    const down = (): void => {
      if (live.current.zone !== 'section') flushSync(() => setZoneState('section'))
    }
    scrollRoot.addEventListener('mousedown', down, true)
    return () => scrollRoot.removeEventListener('mousedown', down, true)
  }, [scrollRoot])

  const run = (command: string): void => {
    const { zone: at, sections: list, current: shown } = live.current
    const hinted = hintIndex(command)
    if (hinted !== null) {
      if (at === 'list') {
        const section = list[hinted]
        if (section) {
          live.current.onSection(section.id)
          setZone('section')
        }
        return
      }
      if (!form.getSnapshot().overlayOpen) form.pickLabel(hinted)
      return
    }
    if (command === 'help') {
      setHelpOpen((shown) => !shown)
      return
    }
    // Пока открыта таблица клавиш, под ней ничего не двигается: закрыть — «?» или Esc.
    if (helpOpenRef.current) return
    if (live.current.onCommand?.(command, at) === true) return
    switch (command) {
      case 'section-next':
      case 'section-prev': {
        const next = stepVimSettingsSection(list, shown, command === 'section-next' ? 1 : -1)
        if (next !== undefined) live.current.onSection(next)
        return
      }
      case 'section-open':
        setZone('section')
        return
    }
    if (at === 'list') return
    // Открытый список (VimSelect) шагает по j / k, как по стрелкам.
    const step = SCROLL_TO_CURSOR[command]
    if (step && form.getSnapshot().overlayOpen) {
      form.run(step)
      return
    }
    form.run(command)
  }

  const escape = (from: 'insert' | 'command'): void => {
    if (escapeLeavesField && from === 'insert') return
    if (form.escapeOverlay()) return
    if (helpOpenRef.current) {
      setHelpOpen(false)
      return
    }
    const at = live.current.zone
    if (live.current.escapeFirst?.(at) === true) return
    if (at === 'section') {
      setZone('list')
      return
    }
    live.current.onEscape?.()
  }

  const vim = useVimFormMode({
    keymap: enabled ? (inList ? listHinted : hints.keymap) : null,
    popup: win,
    box,
    open,
    anyField: true,
    // Модальный диалог в том же документе и запись сочетания клавиш забирают клавиши себе.
    passThrough: () => passThrough?.() === true || win?.document.querySelector('[aria-modal="true"], [data-recording]') != null,
    onCommand: run,
    onEscape: escape,
    repeatable,
    countable,
  })

  return {
    form,
    mode: vim.mode,
    pending: vim.pending,
    zone,
    setZone,
    labels: inList ? [] : hints.labels,
    sectionLabels,
    keymap: enabled ? (inList ? listKeymap : sectionKeymap) : null,
    sectionKeymap,
    listKeymap,
    helpOpen,
    setHelpOpen,
    onBoxFocus: vim.onBoxFocus,
    onBoxBlur: vim.onBoxBlur,
  }
}
