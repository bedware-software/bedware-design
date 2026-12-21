import type { VimKeymap } from './keys';
import { type VimKeyBinding } from './keymap';
/** Где сейчас клавиши: в списке разделов или в открытом разделе. */
export type VimSettingsZone = 'list' | 'section';
/** Раздел настроек: id — что получает приложение, name — откуда берётся его буква. */
export interface VimSettingsSection {
    id: string;
    name: string;
}
/** Клавиши раздела поверх раскладки формы: j/k и страничные клавиши прокручивают, а не водят курсор
 *  (курсор остаётся на ↓/↑ и Tab). */
export declare const VIM_SETTINGS_SCROLL_BINDINGS: readonly VimKeyBinding[];
/** Клавиши списка разделов. Строчных букв нет: они — буквы разделов. */
export declare const VIM_SETTINGS_LIST_BINDINGS: readonly VimKeyBinding[];
/** Что делают команды списка — для таблицы клавиш. */
export declare const VIM_SETTINGS_LIST_COMMAND_LABELS: Readonly<Record<string, string>>;
/**
 * Раскладка раздела: раскладка формы ({@link vimFormKeymap}) с прокруткой на j/k, Ctrl+D/U, gg/G.
 * `omit`, `extra` и `base` — как у vimFormKeymap; `extra` идут первыми и выигрывают столкновения.
 */
export declare function vimSettingsSectionKeymap({ omit, extra, base }?: {
    omit?: readonly string[];
    extra?: readonly VimKeyBinding[];
    base?: VimKeymap;
}): VimKeymap;
/**
 * Раскладка списка разделов: {@link VIM_SETTINGS_LIST_BINDINGS} и свои привязки приложения
 * (`extra`, первыми: ZZ, Ctrl+S, `/`). Строчная буква в `extra` уходит из букв разделов.
 */
export declare function vimSettingsListKeymap({ omit, extra, base }?: {
    omit?: readonly string[];
    extra?: readonly VimKeyBinding[];
    base?: VimKeymap;
}): VimKeymap;
/** Раздел по умолчанию: форма без поиска и без копирования из строки (так в Runwa). */
export declare const DEFAULT_VIM_SETTINGS_SECTION_KEYMAP: VimKeymap;
/** Список разделов по умолчанию. */
export declare const DEFAULT_VIM_SETTINGS_LIST_KEYMAP: VimKeymap;
/** Буквы разделов по их именам — из букв, свободных в раскладке списка. Не зависят от того, какой
 *  раздел открыт: у раздела одна и та же буква. */
export declare function vimSettingsSectionLabels(sections: readonly VimSettingsSection[], listKeymap: VimKeymap): string[];
/** Раздел на `delta` от `current` по кругу; если `current` нет в списке — от первого. */
export declare function stepVimSettingsSection(sections: readonly VimSettingsSection[], current: string, delta: number): string | undefined;
