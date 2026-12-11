import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, Ref } from 'react';
export interface KbdProps extends HTMLAttributes<HTMLElement> {
    /** Где стоит клавиша: на поле ввода или на кнопке. Внутри Button вид «на кнопке» включается сам. */
    on?: 'field' | 'button';
}
/** Одна клавиша. */
export declare function Kbd({ on, className, ...rest }: KbdProps): import("react").JSX.Element;
/** Подсказка «подпись + клавиши» для полосы подсказок. Без клавиш не рисуется. */
export declare function Hint({ label, keys }: {
    label: ReactNode;
    keys: ReactNode[];
}): import("react").JSX.Element | null;
export interface HintButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    label: ReactNode;
    keys: ReactNode[];
    /** Значок 12px перед подписью: по нему видно, что подсказку можно нажать. */
    icon?: ReactNode;
    ref?: Ref<HTMLButtonElement>;
}
/** Подсказка, по которой можно щёлкнуть: то же действие, что и её клавиши. В покое — как Hint со значком,
 *  под курсором — пластина под всей подсказкой. Ставится в HintBar рядом с обычными Hint. */
export declare function HintButton({ label, keys, icon, className, type, ...rest }: HintButtonProps): import("react").JSX.Element;
export interface HintBarProps extends HTMLAttributes<HTMLDivElement> {
    /** Узкие панели: подсказки переносятся на новые строки, а не обрезаются. */
    wrap?: boolean;
}
/** Полоса подсказок вдоль нижнего края поверхности с клавиатурой. */
export declare function HintBar({ wrap, className, ...rest }: HintBarProps): import("react").JSX.Element;
