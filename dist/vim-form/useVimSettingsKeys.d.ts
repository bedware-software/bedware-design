import { type RefObject } from 'react';
import { type VimFormController, type VimFormLabelMode, type VimFormWarn } from './form';
import type { VimKeymap } from './keys';
import { type KeySequenceOptions, type VimMode } from './mode';
import { type VimSettingsSection, type VimSettingsZone } from './settings';
export interface VimSettingsKeysOptions extends KeySequenceOptions {
    /** Выключает клавиши целиком (настройка приложения или Vim ещё не готов): обычная форма, с Tab. */
    enabled?: boolean;
    /** Окно, с которого читаются клавиши. По умолчанию `window`. */
    win?: Window | null;
    /** Показано ли окно настроек — для того, что остаётся смонтированным, пока закрыто. */
    open?: boolean;
    /** Корень формы раздела: в нём ищутся `[data-vim-item]`. */
    root: HTMLElement | null;
    /** То, что прокручивает раздел (`position: relative`). Нажатие мышью в нём переводит клавиши в раздел. */
    scrollRoot: HTMLElement | null;
    /** Разделы в порядке боковой панели, сверху вниз. */
    sections: readonly VimSettingsSection[];
    /** id открытого раздела. */
    current: string;
    /** Открыть раздел (буква, J/K, ↓/↑ в списке). */
    onSection: (id: string) => void;
    /** Где клавиши при каждом открытии окна (`open` → true). По умолчанию 'list'; окно, открытое ради
     *  раздела (About из меню, ссылка), — 'section', или `setZone('section')` после открытия. */
    initialZone?: VimSettingsZone;
    /** Раскладка раздела; по умолчанию DEFAULT_VIM_SETTINGS_SECTION_KEYMAP. */
    keymap?: VimKeymap;
    /** Раскладка списка; по умолчанию DEFAULT_VIM_SETTINGS_LIST_KEYMAP. */
    listKeymap?: VimKeymap;
    /** Какие настройки раздела с метками; по умолчанию 'visible' — только на экране, по букве. */
    labels?: VimFormLabelMode;
    /** Каждая команда сначала идёт сюда (метки `hint-<n>` и section-* тоже), кроме тех, что
     *  глушит открытая таблица клавиш. true — принята, хук её больше не трогает; иначе хук делает
     *  своё (буквы, листание, вход), а в разделе остальное получает форма. */
    onCommand?: (command: string, zone: VimSettingsZone) => boolean | void;
    /** Esc для своих слоёв приложения (результаты поиска, предупреждение о несохранённом): зовётся
     *  после открытого списка и таблицы клавиш, до «раздел → список». true — Esc принят. */
    escapeFirst?: (zone: VimSettingsZone) => boolean;
    /** true — действует раскладка раздела, а место (`zone`) не меняется: пока поверх списка
     *  показаны результаты поиска приложения. Форма при этом остаётся выключенной, если место —
     *  список; её открытый слой (form.openOverlay) команды получает и так. */
    sectionKeys?: boolean;
    /** Esc в списке, когда закрывать больше нечего: обычно закрыть окно. */
    onEscape?: () => void;
    /** true — Esc в текстовом поле только выходит из поля (в COMMAND). */
    escapeLeavesField?: boolean;
    /** true, пока клавиши принадлежат самой форме (идёт запись сочетания). */
    passThrough?: () => boolean;
    /** Поле поиска приложения: фокус в нём — INSERT (как у useVimFormMode). */
    box?: RefObject<HTMLInputElement | null>;
    warn?: VimFormWarn;
}
export interface VimSettingsKeys {
    form: VimFormController;
    /** null, пока клавиши выключены. */
    mode: VimMode | null;
    pending: string;
    zone: VimSettingsZone;
    /** Чьи клавиши действуют: `zone`, или 'section', пока `sectionKeys`. По нему рисуются подсказки. */
    keysZone: VimSettingsZone;
    /** Сменить место (обычный setState, ссылка постоянная). Перед `form.requestCursor` оберните во
     *  flushSync: выключенная форма отдаёт элементу фокус вместо курсора. */
    setZone: (zone: VimSettingsZone) => void;
    /** Метки настроек раздела (VimFormLabels); пусто, пока клавиши в списке. */
    labels: string[];
    /** Буква каждого раздела, в порядке `sections`. */
    sectionLabels: string[];
    /** Раскладка текущего места без меток — для подсказок; null, пока клавиши выключены. */
    keymap: VimKeymap | null;
    sectionKeymap: VimKeymap;
    listKeymap: VimKeymap;
    helpOpen: boolean;
    setHelpOpen: (open: boolean) => void;
    /** Для поля поиска (`box`), как у useVimFormMode. */
    onBoxFocus: () => void;
    onBoxBlur: () => void;
}
/**
 * Клавиши Vim окна настроек. В списке: буква раздела — войти в него, section-next / section-prev —
 * листать по кругу, section-open — войти. В разделе: метка — к настройке, остальное — форме; пока
 * открыт выпадающий список, j/k шагают по нему. J/K листают разделы в обоих местах.
 * Esc: (из поля, с escapeLeavesField, — только выход) → открытый список → таблица клавиш →
 * `escapeFirst` → раздел → список → `onEscape`.
 */
export declare function useVimSettingsKeys({ enabled, win, open, root, scrollRoot, sections, current, onSection, initialZone, keymap: sectionKeymap, listKeymap, labels: labelMode, sectionKeys, onCommand, escapeFirst, onEscape, escapeLeavesField, passThrough, box, warn, repeatable, countable, }: VimSettingsKeysOptions): VimSettingsKeys;
