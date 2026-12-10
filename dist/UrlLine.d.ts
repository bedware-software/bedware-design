import type { HTMLAttributes } from 'react';
export interface UrlLineProps extends HTMLAttributes<HTMLDivElement> {
    /** insert — режим ввода: в тёмной теме линия 2px цвета пластины, в светлой вся строка — жёлтая пластина. */
    mode?: 'command' | 'insert';
}
/** Адресная строка линией: ни рамки, ни заливки — линия под строкой. Внутри — что угодно:
 *  кнопки-значки без рамки, `<input className="bw-urlline__input">`, метка режима `VimModeLabel`. */
export declare function UrlLine({ mode, className, children, ...rest }: UrlLineProps): import("react").JSX.Element;
