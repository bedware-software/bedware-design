import { jsx as _jsx } from "react/jsx-runtime";
import { cx } from './util';
/** Адресная строка линией: ни рамки, ни заливки — линия под строкой. Внутри — что угодно:
 *  кнопки-значки без рамки, `<input className="bw-urlline__input">`, метка режима `VimModeLabel`. */
export function UrlLine({ mode = 'command', className, children, ...rest }) {
    return _jsx("div", { className: cx('bw-urlline', className), "data-mode": mode, ...rest, children: children });
}
//# sourceMappingURL=UrlLine.js.map