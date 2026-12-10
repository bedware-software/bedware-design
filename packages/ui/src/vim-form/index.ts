// Вход `@bedware/ui/vim-form`: клавиатурная навигация по формам настроек, как в Vim.
// Отдельный вход, чтобы приложения, которым она не нужна, её код не тянули.
// Вид (кольцо курсора, метки, таблица клавиш) — в общем `@bedware/ui/styles.css`.
export {
  SEQUENCE_JOIN, MAX_COUNT, KeySequencer, keyTokenFromEvent, isCtrlToken, matchKeys, timesFor, runTimes,
  parseKeySequence, formatKeySequence, displayKeySequence, bindKeys, keysFor, vimKeyCaps, vimKeyCapsAll, LEAVE_INSERT_CAP,
  type VimKeymap, type VimKeymapEntries, type KeymapMatch, type KeyEventLike,
} from './keys'
export {
  DEFAULT_VIM_FORM_BINDINGS, DEFAULT_VIM_FORM_KEYMAP, VIM_FORM_COMMAND_LABELS, VIM_FORM_SCROLL_COMMANDS, createVimKeymap, vimFormKeymap, vimFormCommandsInOrder,
  type VimKeyBinding, type VimFormCommand,
} from './keymap'
export {
  VIM_FORM_REPEATABLE, VIM_FORM_COUNTABLE, useVimFormMode, usePopupVimMode, useKeySequence,
  isTypingElement, isEscapeKey, isCopyKey, isLeaveInsertKey,
  type VimMode, type KeySequenceOptions,
} from './mode'
export { hintAlphabet, hintLabels, withHints, hintIndex, useVimFormHints, usePopupHints, type HintName } from './hints'
export {
  VimFormController, VimFormContext, useVimForm, useVimFormSnapshot, useVimFormLabelCount, setItemStepper,
  inferItemKind, stepIndex, stepRangeValue, nearestCell,
  type VimItemKind, type KindSource, type VimFormOverlay, type VimFormSnapshot, type VimFormWarn, type VimFormLabelMode,
} from './form'
export { useVimFormKeys, type VimFormKeysOptions, type VimFormKeys } from './useVimFormKeys'
export {
  VimFormLabels, VimFormCursorHints, VimFormHintBar, VimFormKeysHelp, KeysHelp, VIM_FORM_TEXTS,
  type VimFormTexts, type VimFormRowHint,
} from './VimForm'
export { VimSelect, type VimSelectProps, type VimSelectOption } from './VimSelect'
export {
  VIM_SETTINGS_SCROLL_BINDINGS, VIM_SETTINGS_LIST_BINDINGS, VIM_SETTINGS_LIST_COMMAND_LABELS,
  DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, DEFAULT_VIM_SETTINGS_LIST_KEYMAP,
  vimSettingsSectionKeymap, vimSettingsListKeymap, vimSettingsSectionLabels, stepVimSettingsSection,
  type VimSettingsZone, type VimSettingsSection,
} from './settings'
export { useVimSettingsKeys, type VimSettingsKeysOptions, type VimSettingsKeys } from './useVimSettingsKeys'
export { VimSectionLetter, VimSettingsHintBar, VimSettingsKeysHelp } from './VimSettings'
export { VimModeLabel, type VimModeLabelProps } from './VimModeLabel'
