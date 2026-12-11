import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Kbd } from './Kbd';
import { cx } from './util';
/** Клавиша строки списка: цифра быстрого запуска или метка. */
export function RowKey({ quiet, className, ...rest }) {
    return _jsx("span", { "aria-hidden": "true", className: cx('bw-rowkey', quiet && 'bw-rowkey--quiet', className), ...rest });
}
/** Высокая строка результата палитры: значок, заголовок, подзаголовок. */
export function ResultRow({ title, subtitle, icon, imageSrc, corner, alias, note, numberHint, selected = false, className, ...rest }) {
    return (_jsxs("div", { role: "option", "aria-selected": selected, className: cx('bw-result', className), ...rest, children: [numberHint !== undefined && _jsx(RowKey, { children: numberHint }), (icon || imageSrc) && (_jsxs("div", { className: cx('bw-result__icon', imageSrc && 'bw-result__icon--image'), children: [imageSrc ? _jsx("img", { src: imageSrc, alt: "", draggable: false }) : icon, corner && _jsx("span", { "aria-hidden": "true", className: "bw-result__corner", children: corner })] })), _jsxs("div", { className: "bw-result__body", children: [_jsxs("div", { className: "bw-result__line", children: [_jsx("span", { className: "bw-result__title", children: title }), alias && _jsx(Kbd, { children: alias })] }), subtitle && _jsx("div", { className: "bw-result__sub", children: subtitle })] }), note && _jsx("span", { className: "bw-result__note", children: note })] }));
}
/** Плотная строка команды: клавиша строки, подпись, сочетание клавиш. */
export function CommandRow({ rowKey, rowKeyQuiet, keys, selected = false, className, children, ...rest }) {
    return (_jsxs("div", { role: "option", "aria-selected": selected, className: cx('bw-command', className), ...rest, children: [rowKey !== undefined && _jsx("span", { className: "bw-command__cap", children: _jsx(RowKey, { quiet: rowKeyQuiet, children: rowKey }) }), _jsx("span", { className: "bw-command__label", children: children }), keys && keys.length > 0 && _jsx("span", { className: "bw-command__keys", children: keys.map((key, i) => _jsx(Kbd, { children: key }, i)) })] }));
}
const CHEVRON = _jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "m6 9 6 6 6-6" }) });
/** Строка списка. Без subtitle — плотная 32px: значок, подпись в одну строку с обрезкой, пояснение справа.
 *  С subtitle — в две строки: плитка со значком, заголовок и подпись под ним (сохранённые пароли, записи с подробностями).
 *  Вне списка с выбором передайте свой role (например role="listitem") — он заменит role="option". */
export function ListRow({ rowKey, icon, subtitle, expanded, note, side, selected = false, className, children, ...rest }) {
    const two = subtitle !== undefined && subtitle !== null;
    return (_jsxs("div", { role: "option", "aria-selected": selected, "aria-expanded": expanded, className: cx('bw-listrow', two && 'bw-listrow--two', className), ...rest, children: [rowKey !== undefined && _jsx(RowKey, { children: rowKey }), icon && _jsx("span", { className: two ? 'bw-listrow__tile' : 'bw-listrow__icon', children: icon }), two
                ? _jsxs("span", { className: "bw-listrow__body", children: [_jsx("span", { className: "bw-listrow__label", children: children }), _jsx("span", { className: "bw-listrow__sub", children: subtitle })] })
                : _jsx("span", { className: "bw-listrow__label", children: children }), note && _jsx("span", { className: "bw-listrow__note", children: note }), expanded !== undefined && _jsx("span", { className: "bw-listrow__chevron", children: CHEVRON }), side && _jsx("span", { className: "bw-listrow__side", children: side })] }));
}
/** Заголовок группы над строками списка: ярлык-пластина. */
export function GroupTitle({ className, children, ...rest }) {
    return _jsx("div", { role: "presentation", className: cx('bw-group-title', className), ...rest, children: _jsx("span", { children: children }) });
}
//# sourceMappingURL=PaletteRows.js.map