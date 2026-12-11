import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Kbd } from './Kbd';
import { RowKey } from './PaletteRows';
import { cx } from './util';
/** Дерево сайдбара: вкладки и группы вкладок. Внутри — TreeRow, TreeGroup, TreeDrop, TreeNewRow. */
export function TreeList({ gutter, size = 'md', className, style, ...rest }) {
    const s = gutter !== undefined ? { ...style, '--bw-tree-gutter': `${gutter}px` } : style;
    return _jsx("div", { role: "tree", className: cx('bw-tree', size === 'lg' && 'bw-tree--lg', className), style: s, ...rest });
}
/** Строка дерева: вкладка. Внутри раскрытой TreeGroup получает отступ и направляющую цветом группы. */
export function TreeRow({ rowKey, icon, side, current, picked, ghost, className, children, ...rest }) {
    return (_jsxs("div", { role: "treeitem", "aria-current": current || undefined, "aria-selected": picked || undefined, className: cx('bw-tree-row', ghost && 'bw-tree-row--ghost', className), ...rest, children: [rowKey !== undefined && _jsx(RowKey, { children: rowKey }), icon && _jsx("span", { className: "bw-tree-row__icon", children: icon }), _jsx("span", { className: "bw-tree-row__label", children: children }), side && _jsx("span", { className: "bw-tree-row__side", children: side })] }));
}
const CHEVRON_DOWN = _jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "m6 9 6 6 6-6" }) });
const CHEVRON_RIGHT = _jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "m9 6 6 6-6 6" }) });
/** Группа вкладок: шапка с пилюлей (шеврон, имя, счётчик) и, если раскрыта, вкладки под ней с направляющей. */
export function TreeGroup({ name, count, color, textColor, expanded = false, rowKey, onHeadClick, headProps, rename, dropTarget, className, style, children, ...rest }) {
    const s = { ...style, '--bw-tree-group-base': color, ...(textColor ? { '--bw-tree-group-ink': textColor } : {}) };
    return (_jsxs("div", { className: cx('bw-tree-group', className), style: s, ...rest, children: [_jsxs("div", { role: "treeitem", "aria-expanded": expanded, onClick: onHeadClick, ...headProps, className: cx('bw-tree-row', 'bw-tree-group__head', dropTarget && 'bw-tree-group__head--drop', headProps?.className), children: [rowKey !== undefined && _jsx(RowKey, { children: rowKey }), _jsxs("span", { className: "bw-tree-group__pill", children: [expanded ? CHEVRON_DOWN : CHEVRON_RIGHT, rename
                                ? _jsx("input", { "aria-label": "\u0418\u043C\u044F \u0433\u0440\u0443\u043F\u043F\u044B", autoFocus: true, ...rename, className: cx('bw-tree-group__input', rename.className), onClick: (e) => { e.stopPropagation(); rename.onClick?.(e); } })
                                : _jsx("span", { className: "bw-tree-group__name", children: name }), count !== undefined && count !== null && _jsx("span", { className: "bw-tree-group__count", children: count })] })] }), expanded && children && _jsx("div", { role: "group", className: "bw-tree-group__kids", children: children })] }));
}
/** Место, куда встанет перетаскиваемая строка: черта 3px accent. Ставится между строками (и внутри группы). */
export function TreeDrop({ className, ...rest }) {
    return _jsx("div", { role: "presentation", className: cx('bw-tree-drop', className), ...rest });
}
/** Последняя строка дерева «New Tab»: голая кнопка, под курсором — пластина со срезами и клавиши. */
export function TreeNewRow({ icon, keys, className, children, type = 'button', ...rest }) {
    return (_jsxs("button", { type: type, className: cx('bw-tree-row', 'bw-tree-new', className), ...rest, children: [icon && _jsx("span", { className: "bw-tree-row__icon", children: icon }), _jsx("span", { className: "bw-tree-row__label", children: children }), keys && keys.length > 0 && _jsx("span", { className: "bw-tree-new__keys", children: keys.map((k, i) => _jsx(Kbd, { children: k }, i)) })] }));
}
//# sourceMappingURL=Tree.js.map