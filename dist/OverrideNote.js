import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { cx } from './util';
/** Пометка «настройку перекрыл кто-то снаружи»: полоса под строкой настройки.
 *  Детьми — кто именно или каким значением: имя расширения, клавиши. Последним ребёнком PanelRow встаёт под всю строку. */
export function OverrideNote({ by, label, icon, action, className, children, ...rest }) {
    return (_jsxs("div", { role: "note", className: cx('bw-override', className), ...rest, children: [_jsx("span", { className: "bw-override__icon", children: _jsxs("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [_jsx("path", { d: "M12 9v4M12 17h.01" }), _jsx("path", { d: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" })] }) }), label ?? _jsxs(_Fragment, { children: ["Overridden by ", by] }), (icon || children) && _jsxs("span", { className: "bw-override__who", children: [icon, children] }), action && _jsx("span", { className: "bw-override__action", children: action })] }));
}
//# sourceMappingURL=OverrideNote.js.map