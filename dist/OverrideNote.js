import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from './util';
/** Пометка «настройку перекрыл кто-то снаружи»: полоса под строкой настройки.
 *  Детьми — кто именно или каким значением: имя расширения, клавиши. Последним ребёнком PanelRow встаёт под всю строку. */
export function OverrideNote({ by, label, icon, action, tone = 'warning', className, children, ...rest }) {
    return (_jsxs("div", { role: "note", className: cx('bw-override', tone === 'success' && 'bw-override--success', className), ...rest, children: [_jsx("span", { className: "bw-override__icon", children: _jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: tone === 'success'
                        ? _jsxs(_Fragment, { children: [_jsx("path", { d: "M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z" }), _jsx("path", { d: "m9 12 2 2 4-4" })] })
                        : _jsxs(_Fragment, { children: [_jsx("path", { d: "M12 9v4M12 17h.01" }), _jsx("path", { d: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" })] }) }) }), label ?? _jsxs(_Fragment, { children: ["Overridden by ", by] }), (icon || children) && _jsxs("span", { className: "bw-override__who", children: [icon, children] }), action && _jsx("span", { className: "bw-override__action", children: action })] }));
}
//# sourceMappingURL=OverrideNote.js.map