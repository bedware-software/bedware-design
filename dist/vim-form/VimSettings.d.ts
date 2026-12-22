import type { ReactNode } from 'react';
import type { VimMode } from './mode';
import type { VimSettingsKeys } from './useVimSettingsKeys';
import { type VimFormRowHint, type VimFormTexts } from './VimForm';
/** Буква раздела над левым верхним углом его значка, там же, где метка настройки. Кладётся внутрь
 *  NavItem (он `position: relative`); видна только в COMMAND. Выступает за пункт на 6px влево и на
 *  7px вверх (.bw-vimlabel--section): прокручиваемый список это обрезает — родителю нужно место,
 *  например 8px слева у прокручиваемой коробки. */
export declare function VimSectionLetter({ label, mode, pending }: {
    label?: string;
    mode: VimMode | null;
    pending?: string;
}): import("react").JSX.Element | null;
/** Полоса подсказок окна настроек: клавиши списка или раздела. `children` — свои подсказки
 *  приложения (поиск, сохранение) в режиме COMMAND, перед «Close» / «Sections»; что показать в каком
 *  месте, приложение решает по `vim.zone`. */
export declare function VimSettingsHintBar({ vim, texts, rowHints, escapeLeavesField, children, className }: {
    vim: VimSettingsKeys;
    texts?: Partial<VimFormTexts>;
    rowHints?: readonly VimFormRowHint[];
    /** Как у useVimSettingsKeys. */
    escapeLeavesField?: boolean;
    children?: ReactNode;
    className?: string;
}): import("react").JSX.Element | null;
/** Таблица «?» окна настроек: клавиши списка или раздела. `listCommands` / `commands` — строки
 *  по порядку (свои команды приложения дописываются туда), `commandLabels` — подписи поверх своих. */
export declare function VimSettingsKeysHelp({ vim, listCommands, commands, commandLabels, texts, children, fixed, columns }: {
    vim: VimSettingsKeys;
    listCommands?: readonly string[];
    commands?: readonly string[];
    commandLabels?: Readonly<Record<string, ReactNode>>;
    texts?: Partial<VimFormTexts>;
    children?: ReactNode;
    fixed?: boolean;
    columns?: 1 | 2;
}): import("react").JSX.Element | null;
