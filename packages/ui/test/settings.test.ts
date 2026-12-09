import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SEQUENCE_JOIN, parseKeySequence, type VimKeymap } from '../src/vim-form/keys'
import {
  DEFAULT_VIM_SETTINGS_LIST_KEYMAP, DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, stepVimSettingsSection, vimSettingsListKeymap,
  vimSettingsSectionKeymap, vimSettingsSectionLabels,
} from '../src/vim-form/settings'

const bound = (map: VimKeymap, keys: string): string | undefined => {
  const seq = parseKeySequence(keys)
  assert.ok(Array.isArray(seq), `не разобралось: ${keys}`)
  return map.get(seq.join(SEQUENCE_JOIN))
}

test('раздел: j/k, Ctrl+D/U, gg/G прокручивают, ↓/↑ и Tab водят курсор', () => {
  const map = DEFAULT_VIM_SETTINGS_SECTION_KEYMAP
  assert.equal(bound(map, 'j'), 'scroll-down')
  assert.equal(bound(map, 'k'), 'scroll-up')
  assert.equal(bound(map, '<C-d>'), 'scroll-half-down')
  assert.equal(bound(map, '<C-u>'), 'scroll-half-up')
  assert.equal(bound(map, 'gg'), 'scroll-top')
  assert.equal(bound(map, 'G'), 'scroll-bottom')
  assert.equal(bound(map, '<Down>'), 'cursor-down')
  assert.equal(bound(map, '<Up>'), 'cursor-up')
  assert.equal(bound(map, '<Tab>'), 'cursor-down')
  assert.equal(bound(map, 'J'), 'section-next')
  assert.equal(bound(map, 'gt'), 'section-next')
  assert.equal(bound(map, 'l'), 'value-next')
  assert.equal(bound(map, '?'), 'help')
})

test('раздел по умолчанию без поиска и копирования; свои привязки выигрывают', () => {
  assert.equal(bound(DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, '/'), undefined)
  assert.equal(bound(DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, 'y'), undefined)
  const own = vimSettingsSectionKeymap({ extra: [{ keys: 'ZZ', command: 'save' }] })
  assert.equal(bound(own, 'ZZ'), 'save')
  assert.equal(bound(own, '/'), 'filter')
})

test('список: стрелки, J/K, Enter; ни одной строчной буквы', () => {
  const map = DEFAULT_VIM_SETTINGS_LIST_KEYMAP
  assert.equal(bound(map, '<Down>'), 'section-next')
  assert.equal(bound(map, '<Up>'), 'section-prev')
  assert.equal(bound(map, 'J'), 'section-next')
  assert.equal(bound(map, 'K'), 'section-prev')
  for (const keys of ['<CR>', '<Right>', '<Tab>', '<Space>']) assert.equal(bound(map, keys), 'section-open')
  assert.equal(bound(map, '?'), 'help')
  for (const seq of map.keys()) assert.doesNotMatch(seq.split(SEQUENCE_JOIN)[0], /^[a-z]$/)
})

test('буквы разделов — из имён и не меняются', () => {
  const sections = [
    { id: 'general', name: 'General' },
    { id: 'extensions', name: 'Extensions' },
    { id: 'site', name: 'Site permissions' },
    { id: 'search', name: 'App Search' },
  ]
  const labels = vimSettingsSectionLabels(sections, DEFAULT_VIM_SETTINGS_LIST_KEYMAP)
  assert.equal(labels.length, 4)
  assert.equal(labels[0], 'g')
  assert.equal(labels[1], 'e')
  assert.equal(labels[2], 's')
  assert.equal(labels[3], 'a')
  assert.equal(new Set(labels).size, labels.length)
  assert.deepEqual(vimSettingsSectionLabels(sections, DEFAULT_VIM_SETTINGS_LIST_KEYMAP), labels)
})

test('строчная буква, занятая приложением в списке, уходит из букв разделов', () => {
  const list = vimSettingsListKeymap({ extra: [{ keys: 'g', command: 'own' }] })
  const [general] = vimSettingsSectionLabels([{ id: 'general', name: 'General' }], list)
  assert.notEqual(general, 'g')
})

test('section-next / section-prev — по кругу', () => {
  const sections = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }]
  assert.equal(stepVimSettingsSection(sections, 'a', 1), 'b')
  assert.equal(stepVimSettingsSection(sections, 'c', 1), 'a')
  assert.equal(stepVimSettingsSection(sections, 'a', -1), 'c')
  assert.equal(stepVimSettingsSection(sections, 'нет', 1), 'b')
  assert.equal(stepVimSettingsSection([], 'a', 1), undefined)
})
