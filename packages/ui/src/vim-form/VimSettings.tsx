// Что рисуют клавиши окна настроек в два места (useVimSettingsKeys): буква раздела в списке,
// полоса подсказок и таблица клавиш для списка или раздела. Вид — в components/components.css.

import type { ReactNode } from 'react'
import { Hint, HintBar } from '../Kbd'
import { RowKey } from '../PaletteRows'
import { useVimFormSnapshot } from './form'
import { vimKeyCaps, vimKeyCapsAll } from './keys'
import { vimFormCommandsInOrder } from './keymap'
import type { VimMode } from './mode'
import { VIM_SETTINGS_LIST_COMMAND_LABELS } from './settings'
import type { VimSettingsKeys } from './useVimSettingsKeys'
import { KeysHelp, VIM_FORM_TEXTS, VimFormHintBar, VimFormKeysHelp, type VimFormRowHint, type VimFormTexts } from './VimForm'

const textsWith = (texts?: Partial<VimFormTexts>): VimFormTexts => (texts ? { ...VIM_FORM_TEXTS, ...texts } : VIM_FORM_TEXTS)

/** Буква раздела над левым верхним углом его значка, там же, где метка настройки. Кладётся внутрь
 *  NavItem (он `position: relative`); видна только в COMMAND. Выступает за пункт на 6px влево и на
 *  7px вверх (.bw-vimlabel--section): прокручиваемый список это обрезает — родителю нужно место,
 *  например 8px слева у прокручиваемой коробки. */
export function VimSectionLetter({ label, mode, pending = '' }: {
  label?: string
  mode: VimMode | null
  pending?: string
}) {
  if (mode !== 'command' || !label) return null
  const typed = pending && label.startsWith(pending) ? pending.length : 0
  return (
    <RowKey className="bw-vimlabel bw-vimlabel--section" data-faded={pending && !typed ? '' : undefined}>
      {typed > 0 && <span className="bw-vimlabel__typed">{label.slice(0, typed)}</span>}{label.slice(typed)}
    </RowKey>
  )
}

/** Полоса подсказок окна настроек: клавиши списка или раздела. `children` — свои подсказки
 *  приложения (поиск, сохранение) в режиме COMMAND, перед «Close» / «Sections»; что показать в каком
 *  месте, приложение решает по `vim.zone`. */
export function VimSettingsHintBar({ vim, texts, rowHints, escapeLeavesField, children, className }: {
  vim: VimSettingsKeys
  texts?: Partial<VimFormTexts>
  rowHints?: readonly VimFormRowHint[]
  /** Как у useVimSettingsKeys. */
  escapeLeavesField?: boolean
  children?: ReactNode
  className?: string
}) {
  const { overlayOpen } = useVimFormSnapshot(vim.form)
  const t = textsWith(texts)
  if (!vim.mode) return null
  if (vim.keysZone === 'list' && vim.mode === 'command') {
    const caps = (...commands: string[]): string[] => vimKeyCaps(vim.listKeymap, ...commands)
    return (
      <HintBar wrap className={className}>
        <Hint label={t.section} keys={caps('section-next', 'section-prev')} />
        <Hint label={t.intoSection} keys={caps('section-open')} />
        {vim.sectionLabels[0] && <Hint label={t.goTo} keys={[vim.sectionLabels[0]]} />}
        {children}
        <Hint label={t.close} keys={['Esc']} />
        <Hint label={t.keys} keys={caps('help')} />
      </HintBar>
    )
  }
  return (
    <VimFormHintBar
      form={vim.form}
      keymap={vim.sectionKeymap}
      mode={vim.mode}
      firstLabel={vim.labels[0]}
      escapeLeavesField={escapeLeavesField}
      rowHints={rowHints}
      className={className}
      // Esc из раздела — в список; из открытого списка — закрыть список.
      texts={overlayOpen || vim.keysZone === 'list' ? texts : { ...texts, close: t.sections }}
    >
      <Hint label={t.scroll} keys={vimKeyCaps(vim.sectionKeymap, 'scroll-down', 'scroll-up')} />
      {children}
    </VimFormHintBar>
  )
}

/** Таблица «?» окна настроек: клавиши списка или раздела. `listCommands` / `commands` — строки
 *  по порядку (свои команды приложения дописываются туда), `commandLabels` — подписи поверх своих. */
export function VimSettingsKeysHelp({ vim, listCommands, commands, commandLabels, texts, children, fixed, columns }: {
  vim: VimSettingsKeys
  listCommands?: readonly string[]
  commands?: readonly string[]
  commandLabels?: Readonly<Record<string, ReactNode>>
  texts?: Partial<VimFormTexts>
  children?: ReactNode
  fixed?: boolean
  columns?: 1 | 2
}) {
  if (!vim.helpOpen) return null
  const t = textsWith(texts)
  const close = (): void => vim.setHelpOpen(false)
  if (vim.keysZone === 'list') {
    return (
      <KeysHelp
        title={t.helpTitle}
        closeLabel={t.helpClose}
        fixed={fixed}
        columns={columns}
        rows={[
          ...(listCommands ?? Object.keys(VIM_SETTINGS_LIST_COMMAND_LABELS)).map((command) => ({
            keys: vimKeyCapsAll(vim.listKeymap, command).join('  '),
            what: commandLabels?.[command] ?? VIM_SETTINGS_LIST_COMMAND_LABELS[command] ?? command,
          })),
          { keys: vim.sectionLabels.join(' '), what: t.sectionLetterHelp },
          { keys: 'Esc', what: t.close },
        ]}
        onClose={close}
      >
        {children}
      </KeysHelp>
    )
  }
  return (
    <VimFormKeysHelp
      keymap={vim.sectionKeymap}
      commands={commands ?? vimFormCommandsInOrder({ scroll: true })}
      commandLabels={commandLabels}
      firstLabel={vim.labels[0]}
      texts={texts}
      fixed={fixed}
      columns={columns}
      onClose={close}
    >
      <p className="bw-keyshelp__note">{t.backToSectionsHelp}</p>
      {children}
    </VimFormKeysHelp>
  )
}
