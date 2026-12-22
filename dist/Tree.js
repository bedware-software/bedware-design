import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Kbd } from './Kbd';
import { RowKey } from './PaletteRows';
import { cx } from './util';
/** Дерево сайдбара: вкладки и группы вкладок. Внутри — TreeRow, TreeGroup, TreeDrop, TreeNewRow.
 *  Ограниченное по высоте (height, overflow: auto) — прокручивается: строки и группы не сжимаются. */
export function TreeList({ gutter, size = 'md', density = 'normal', className, style, ...rest }) {
    const s = gutter !== undefined ? { ...style, '--bw-tree-gutter': `${gutter}px` } : style;
    return _jsx("div", { role: "tree", className: cx('bw-tree', size === 'lg' && 'bw-tree--lg', density === 'compact' && 'bw-tree--compact', className), style: s, ...rest });
}
function lineAttrs({ current, picked }) {
    return { 'aria-current': current || undefined, 'aria-selected': picked || undefined };
}
function Lead({ rowKey, lead }) {
    if (lead !== undefined && lead !== null)
        return _jsx("span", { className: "bw-tree-row__lead", children: lead });
    return rowKey !== undefined ? _jsx(RowKey, { children: rowKey }) : null;
}
function Tail({ marks, side }) {
    return _jsxs(_Fragment, { children: [marks && _jsx("span", { className: "bw-tree-row__marks", children: marks }), side && _jsx("span", { className: "bw-tree-row__side", children: side })] });
}
/** Строка дерева: вкладка. Внутри раскрытой TreeGroup получает отступ и направляющую цветом группы. */
export function TreeRow({ rowKey, lead, icon, marks, side, current, picked, ghost, shown, muted, dropTarget, className, children, ...rest }) {
    return (_jsxs("div", { role: "treeitem", ...lineAttrs({ current, picked }), className: cx('bw-tree-row', ghost && 'bw-tree-row--ghost', shown && 'bw-tree-row--shown', muted && 'bw-tree-row--muted', dropTarget && 'bw-tree-row--drop', className), ...rest, children: [_jsx(Lead, { rowKey: rowKey, lead: lead }), icon && _jsx("span", { className: "bw-tree-row__icon", children: icon }), _jsx("span", { className: "bw-tree-row__label", children: children }), _jsx(Tail, { marks: marks, side: side })] }));
}
const CHEVRON_DOWN = _jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "m6 9 6 6 6-6" }) });
const CHEVRON_RIGHT = _jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "m9 6 6 6-6 6" }) });
/** Группа вкладок: шапка с пилюлей (шеврон, имя, счётчик) и, если раскрыта, вкладки под ней с направляющей.
 *  Шапка — такая же строка, как вкладка: метка, значки (marks), кнопки (side), состояния current / picked / ghost. */
export function TreeGroup({ name, count, color, textColor, expanded = false, rowKey, lead, marks, side, current, picked, ghost, shown, onHeadClick, onPillClick, headProps, rename, dropTarget, className, style, children, ...rest }) {
    const s = { ...style, '--bw-tree-group-base': color, ...(textColor ? { '--bw-tree-group-ink': textColor } : {}) };
    const pillClick = onPillClick && ((e) => { e.stopPropagation(); onPillClick(e); });
    return (_jsxs("div", { className: cx('bw-tree-group', className), style: s, ...rest, children: [_jsxs("div", { role: "treeitem", "aria-expanded": expanded, ...lineAttrs({ current, picked }), onClick: onHeadClick, ...headProps, className: cx('bw-tree-row', 'bw-tree-group__head', dropTarget && 'bw-tree-group__head--drop', ghost && 'bw-tree-row--ghost', shown && 'bw-tree-row--shown', headProps?.className), children: [_jsx(Lead, { rowKey: rowKey, lead: lead }), _jsxs("span", { className: cx('bw-tree-group__pill', pillClick && 'bw-tree-group__pill--toggle'), onClick: pillClick, children: [expanded ? CHEVRON_DOWN : CHEVRON_RIGHT, rename
                                ? _jsx("input", { "aria-label": "\u0418\u043C\u044F \u0433\u0440\u0443\u043F\u043F\u044B", autoFocus: true, ...rename, className: cx('bw-tree-group__input', rename.className), onClick: (e) => { e.stopPropagation(); rename.onClick?.(e); } })
                                : _jsx("span", { className: "bw-tree-group__name", children: name }), count !== undefined && count !== null && _jsx("span", { className: "bw-tree-group__count", children: count })] }), _jsx("span", { className: "bw-tree-row__fill" }), _jsx(Tail, { marks: marks, side: side })] }), expanded && children && _jsx("div", { role: "group", className: "bw-tree-group__kids", children: children })] }));
}
/** Сворачиваемый раздел дерева («Archive · 12» внизу Bookshelf): шапка — строка дерева с язычком-пластиной (шеврон, название, число),
 *  как GroupTitle; под ней, если раскрыт, строки без отступа. Состояния шапки — как у строки: current, picked, ghost, dropTarget. */
export function TreeSection({ title, count, expanded = false, rowKey, lead, marks, side, current, picked, ghost, shown, onHeadClick, headProps, dropTarget, className, children, ...rest }) {
    return (_jsxs("div", { className: cx('bw-tree-section', className), ...rest, children: [_jsxs("div", { role: "treeitem", "aria-expanded": expanded, ...lineAttrs({ current, picked }), onClick: onHeadClick, ...headProps, className: cx('bw-tree-row', 'bw-tree-section__head', dropTarget && 'bw-tree-row--drop', ghost && 'bw-tree-row--ghost', shown && 'bw-tree-row--shown', headProps?.className), children: [_jsx(Lead, { rowKey: rowKey, lead: lead }), _jsxs("span", { className: "bw-tree-section__tab", children: [expanded ? CHEVRON_DOWN : CHEVRON_RIGHT, _jsxs("span", { children: [title, count !== undefined && count !== null && _jsxs(_Fragment, { children: [" \u00B7 ", count] })] })] }), _jsx("span", { className: "bw-tree-row__fill" }), _jsx(Tail, { marks: marks, side: side })] }), expanded && children && _jsx("div", { role: "group", className: "bw-tree-section__kids", children: children })] }));
}
/** Пустая строка дерева: «Every reading is in a group», «Drop readings here». Ниже обычной, текст 12px text-dim, под курсором не подсвечивается.
 *  Внутри TreeGroup — с отступом и направляющей, как вкладка. */
export function TreeEmpty({ dropTarget, className, children, ...rest }) {
    return (_jsx("div", { role: "presentation", className: cx('bw-tree-row', 'bw-tree-empty', dropTarget && 'bw-tree-row--drop', className), ...rest, children: _jsx("span", { className: "bw-tree-row__label", children: children }) }));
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