import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from './util';
/** Выбор нескольких из нескольких: фишки в общей подложке с рамкой и срезами, включённая — пластина.
 *  Галочки нет: ширина фишки при включении не меняется (решение 2026-12-10). */
export function Chips({ value, options, onChange, label, min = 1, keepTitle, tabbable = true, disabled, className, ...rest }) {
    const on = new Set(value);
    return (_jsx("div", { role: "group", "aria-label": label, "aria-disabled": disabled || undefined, className: cx('bw-chips', className), ...rest, children: options.map(({ value: option, label: text, icon, title, attrs }) => {
            const checked = on.has(option);
            const keep = checked && on.size <= min;
            return (_jsxs("button", { type: "button", role: "checkbox", "aria-checked": checked, "aria-disabled": keep || undefined, title: keep && keepTitle ? keepTitle : title, disabled: disabled, tabIndex: tabbable ? undefined : -1, ...attrs, onClick: () => {
                    if (keep)
                        return;
                    onChange(options.map((o) => o.value).filter((v) => (v === option ? !checked : on.has(v))));
                }, className: "bw-chips__opt", children: [icon && _jsx("span", { className: "bw-btn__icon", children: icon }), text] }, option));
        }) }));
}
//# sourceMappingURL=Chips.js.map