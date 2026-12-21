// Клавиши Vim окна настроек в два места: список разделов и открытый раздел (см. settings.ts).
// Обвязка поверх useVimForm, useVimFormHints и useVimFormMode, как useVimFormKeys, но с местом
// (`zone`): в списке своя раскладка и буквы разделов, в разделе — раскладка формы с прокруткой
// и метки на видимых настройках.
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useVimForm, useVimFormLabelCount } from './form';
import { hintIndex, useVimFormHints, withHints } from './hints';
import { useVimFormMode } from './mode';
import { DEFAULT_VIM_SETTINGS_LIST_KEYMAP, DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, stepVimSettingsSection, vimSettingsSectionLabels, } from './settings';
const SCROLL_TO_CURSOR = { 'scroll-down': 'cursor-down', 'scroll-up': 'cursor-up' };
/**
 * Клавиши Vim окна настроек. В списке: буква раздела — войти в него, section-next / section-prev —
 * листать по кругу, section-open — войти. В разделе: метка — к настройке, остальное — форме; пока
 * открыт выпадающий список, j/k шагают по нему. J/K листают разделы в обоих местах.
 * Esc: (из поля, с escapeLeavesField, — только выход) → открытый список → таблица клавиш →
 * `escapeFirst` → раздел → список → `onEscape`.
 */
export function useVimSettingsKeys({ enabled = true, win = typeof window === 'undefined' ? null : window, open = true, root, scrollRoot, sections, current, onSection, initialZone = 'list', keymap: sectionKeymap = DEFAULT_VIM_SETTINGS_SECTION_KEYMAP, listKeymap = DEFAULT_VIM_SETTINGS_LIST_KEYMAP, labels: labelMode = 'visible', sectionKeys = false, onCommand, escapeFirst, onEscape, escapeLeavesField = false, passThrough, box, warn, repeatable, countable, }) {
    const [zone, setZoneState] = useState(initialZone);
    // Каждое открытие начинается с initialZone. Во время отрисовки, а не в эффекте: эффект
    // приложения, который открыл окно ради раздела и сказал setZone('section'), идёт после.
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
        setWasOpen(open);
        if (open)
            setZoneState(initialZone);
    }
    const inList = zone === 'list';
    // Где читаются клавиши: место, или раздел поверх списка, пока показан поиск приложения.
    const keysInList = inList && !sectionKeys;
    const form = useVimForm({ enabled: enabled && !inList, root, scrollRoot, resetKey: current, labels: labelMode, warn });
    const labelCount = useVimFormLabelCount(form);
    const hints = useVimFormHints(enabled ? sectionKeymap : null, labelCount);
    const names = sections.map((section) => section.name).join('\u0000');
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const sectionLabels = useMemo(() => vimSettingsSectionLabels(sections, listKeymap), [names, listKeymap]);
    const listHinted = useMemo(() => withHints(listKeymap, sectionLabels), [listKeymap, sectionLabels]);
    const [helpOpen, setHelpOpen] = useState(false);
    const helpOpenRef = useRef(helpOpen);
    helpOpenRef.current = helpOpen;
    // Клавиши читаются в обработчиках окна: всё, что они трогают, — свежее, через ref.
    const live = useRef({ zone, keysInList, sections, current, onSection, onCommand, escapeFirst, onEscape });
    live.current = { zone, keysInList, sections, current, onSection, onCommand, escapeFirst, onEscape };
    const setZone = setZoneState;
    // Нажатие мышью в разделе — клавиши туда же.
    useEffect(() => {
        if (!scrollRoot)
            return;
        const down = () => {
            if (live.current.zone !== 'section')
                flushSync(() => setZoneState('section'));
        };
        scrollRoot.addEventListener('mousedown', down, true);
        return () => scrollRoot.removeEventListener('mousedown', down, true);
    }, [scrollRoot]);
    const run = (command) => {
        const { zone: at, keysInList: list, sections: all, current: shown } = live.current;
        // Пока открыта таблица клавиш, под ней ничего не двигается: закрыть — «?» или Esc.
        if (helpOpenRef.current && command !== 'help')
            return;
        if (live.current.onCommand?.(command, at) === true)
            return;
        const hinted = hintIndex(command);
        if (hinted !== null) {
            if (list) {
                const section = all[hinted];
                if (section) {
                    live.current.onSection(section.id);
                    setZone('section');
                }
                return;
            }
            if (!form.getSnapshot().overlayOpen)
                form.pickLabel(hinted);
            return;
        }
        switch (command) {
            case 'help':
                setHelpOpen((open) => !open);
                return;
            case 'section-next':
            case 'section-prev': {
                const next = stepVimSettingsSection(all, shown, command === 'section-next' ? 1 : -1);
                if (next !== undefined)
                    live.current.onSection(next);
                return;
            }
            case 'section-open':
                setZone('section');
                return;
        }
        if (list)
            return;
        // Открытый слой (VimSelect, поиск приложения) шагает по j / k, как по стрелкам.
        const step = SCROLL_TO_CURSOR[command];
        if (step && form.getSnapshot().overlayOpen) {
            form.run(step);
            return;
        }
        form.run(command);
    };
    const escape = (from) => {
        if (escapeLeavesField && from === 'insert')
            return;
        if (form.escapeOverlay())
            return;
        if (helpOpenRef.current) {
            setHelpOpen(false);
            return;
        }
        const at = live.current.zone;
        if (live.current.escapeFirst?.(at) === true)
            return;
        if (at === 'section') {
            setZone('list');
            return;
        }
        live.current.onEscape?.();
    };
    const vim = useVimFormMode({
        keymap: enabled ? (keysInList ? listHinted : hints.keymap) : null,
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
    });
    return {
        form,
        mode: vim.mode,
        pending: vim.pending,
        zone,
        keysZone: keysInList ? 'list' : 'section',
        setZone,
        labels: keysInList ? [] : hints.labels,
        sectionLabels,
        keymap: enabled ? (keysInList ? listKeymap : sectionKeymap) : null,
        sectionKeymap,
        listKeymap,
        helpOpen,
        setHelpOpen,
        onBoxFocus: vim.onBoxFocus,
        onBoxBlur: vim.onBoxBlur,
    };
}
//# sourceMappingURL=useVimSettingsKeys.js.map