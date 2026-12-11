import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Hint, HintBar } from '../Kbd';
import { RowKey } from '../PaletteRows';
import { useVimFormSnapshot } from './form';
import { vimKeyCaps, vimKeyCapsAll } from './keys';
import { vimFormCommandsInOrder } from './keymap';
import { VIM_SETTINGS_LIST_COMMAND_LABELS } from './settings';
import { KeysHelp, VIM_FORM_TEXTS, VimFormHintBar, VimFormKeysHelp } from './VimForm';
const textsWith = (texts) => (texts ? { ...VIM_FORM_TEXTS, ...texts } : VIM_FORM_TEXTS);
/** Буква раздела над левым верхним углом его значка, там же, где метка настройки. Кладётся внутрь
 *  NavItem (он `position: relative`); видна только в COMMAND. Выступает за пункт на 6px влево и на
 *  7px вверх (.bw-vimlabel--section): прокручиваемый список это обрезает — родителю нужно место,
 *  например 8px слева у прокручиваемой коробки. */
export function VimSectionLetter({ label, mode, pending = '' }) {
    if (mode !== 'command' || !label)
        return null;
    const typed = pending && label.startsWith(pending) ? pending.length : 0;
    return (_jsxs(RowKey, { className: "bw-vimlabel bw-vimlabel--section", "data-faded": pending && !typed ? '' : undefined, children: [typed > 0 && _jsx("span", { className: "bw-vimlabel__typed", children: label.slice(0, typed) }), label.slice(typed)] }));
}
/** Полоса подсказок окна настроек: клавиши списка или раздела. `children` — свои подсказки
 *  приложения (поиск, сохранение) в режиме COMMAND, перед «Close» / «Sections»; что показать в каком
 *  месте, приложение решает по `vim.zone`. */
export function VimSettingsHintBar({ vim, texts, rowHints, escapeLeavesField, children, className }) {
    const { overlayOpen } = useVimFormSnapshot(vim.form);
    const t = textsWith(texts);
    if (!vim.mode)
        return null;
    if (vim.keysZone === 'list' && vim.mode === 'command') {
        const caps = (...commands) => vimKeyCaps(vim.listKeymap, ...commands);
        return (_jsxs(HintBar, { wrap: true, className: className, children: [_jsx(Hint, { label: t.section, keys: caps('section-next', 'section-prev') }), _jsx(Hint, { label: t.intoSection, keys: caps('section-open') }), vim.sectionLabels[0] && _jsx(Hint, { label: t.goTo, keys: [vim.sectionLabels[0]] }), children, _jsx(Hint, { label: t.close, keys: ['Esc'] }), _jsx(Hint, { label: t.keys, keys: caps('help') })] }));
    }
    return (_jsxs(VimFormHintBar, { form: vim.form, keymap: vim.sectionKeymap, mode: vim.mode, firstLabel: vim.labels[0], escapeLeavesField: escapeLeavesField, rowHints: rowHints, className: className, 
        // Esc из раздела — в список; из открытого списка — закрыть список.
        texts: overlayOpen || vim.keysZone === 'list' ? texts : { ...texts, close: t.sections }, children: [_jsx(Hint, { label: t.scroll, keys: vimKeyCaps(vim.sectionKeymap, 'scroll-down', 'scroll-up') }), children] }));
}
/** Таблица «?» окна настроек: клавиши списка или раздела. `listCommands` / `commands` — строки
 *  по порядку (свои команды приложения дописываются туда), `commandLabels` — подписи поверх своих. */
export function VimSettingsKeysHelp({ vim, listCommands, commands, commandLabels, texts, children, fixed, columns }) {
    if (!vim.helpOpen)
        return null;
    const t = textsWith(texts);
    const close = () => vim.setHelpOpen(false);
    if (vim.keysZone === 'list') {
        return (_jsx(KeysHelp, { title: t.helpTitle, closeLabel: t.helpClose, fixed: fixed, columns: columns, rows: [
                ...(listCommands ?? Object.keys(VIM_SETTINGS_LIST_COMMAND_LABELS)).map((command) => ({
                    keys: vimKeyCapsAll(vim.listKeymap, command).join('  '),
                    what: commandLabels?.[command] ?? VIM_SETTINGS_LIST_COMMAND_LABELS[command] ?? command,
                })),
                { keys: vim.sectionLabels.join(' '), what: t.sectionLetterHelp },
                { keys: 'Esc', what: t.close },
            ], onClose: close, children: children }));
    }
    return (_jsxs(VimFormKeysHelp, { keymap: vim.sectionKeymap, commands: commands ?? vimFormCommandsInOrder({ scroll: true }), commandLabels: commandLabels, firstLabel: vim.labels[0], texts: texts, fixed: fixed, columns: columns, onClose: close, children: [_jsx("p", { className: "bw-keyshelp__note", children: t.backToSectionsHelp }), children] }));
}
//# sourceMappingURL=VimSettings.js.map