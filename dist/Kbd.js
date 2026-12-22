import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from './util';
/** Одна клавиша. */
export function Kbd({ on, className, ...rest }) {
    return _jsx("kbd", { className: cx('bw-kbd', on === 'field' && 'bw-kbd--on-field', on === 'button' && 'bw-kbd--on-button', className), ...rest });
}
/** Подсказка «подпись + клавиши» для полосы подсказок. Без клавиш не рисуется. */
export function Hint({ label, keys }) {
    if (keys.length === 0)
        return null;
    return (_jsxs("span", { className: "bw-hint", children: [label, keys.map((key, i) => _jsx(Kbd, { children: key }, i))] }));
}
/** Подсказка, по которой можно щёлкнуть: то же действие, что и её клавиши. В покое — как Hint со значком,
 *  под курсором — пластина под всей подсказкой. Ставится в HintBar рядом с обычными Hint. */
export function HintButton({ label, keys, icon, className, type = 'button', ...rest }) {
    return (_jsxs("button", { type: type, className: cx('bw-hint', 'bw-hint--button', className), ...rest, children: [icon && _jsx("span", { className: "bw-hint__icon", children: icon }), label, keys.map((key, i) => _jsx(Kbd, { children: key }, i))] }));
}
/** Полоса подсказок вдоль нижнего края поверхности с клавиатурой. */
export function HintBar({ wrap = false, className, ...rest }) {
    return _jsx("div", { className: cx('bw-hintbar', wrap && 'bw-hintbar--wrap', className), ...rest });
}
//# sourceMappingURL=Kbd.js.map