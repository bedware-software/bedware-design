import { jsx as _jsx } from "react/jsx-runtime";
/** Метка режима Vim: COMMAND / INSERT. Ширина одна в обоих режимах — смена режима не сдвигает соседей.
 *  На жёлтой пластине (`.bw-plate-area`, строка INSERT светлой темы) INSERT вывернута: чёрная с жёлтым. */
export function VimModeLabel({ mode, indicator = 'quiet', className, ...rest }) {
    return (_jsx("span", { className: className ? `bw-vim-mode ${className}` : 'bw-vim-mode', "data-mode": mode, "data-indicator": indicator, "aria-live": "polite", ...rest, children: mode === 'insert' ? 'INSERT' : 'COMMAND' }));
}
//# sourceMappingURL=VimModeLabel.js.map