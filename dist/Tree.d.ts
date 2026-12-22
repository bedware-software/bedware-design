import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
export interface TreeListProps extends HTMLAttributes<HTMLDivElement> {
    /** Ширина колонки меток слева в px (Vimperium: 33, в плотном — 29). В ней стоят метки строк (rowKey, lead). По умолчанию колонки нет. */
    gutter?: number;
    /** lg — крупнее (Bookshelf): строки 40px, текст 13. */
    size?: 'md' | 'lg';
    /** compact — плотнее: строки 24px вместо 32 (настройка плотности приложения). */
    density?: 'normal' | 'compact';
    ref?: Ref<HTMLDivElement>;
}
/** Дерево сайдбара: вкладки и группы вкладок. Внутри — TreeRow, TreeGroup, TreeDrop, TreeNewRow.
 *  Ограниченное по высоте (height, overflow: auto) — прокручивается: строки и группы не сжимаются. */
export declare function TreeList({ gutter, size, density, className, style, ...rest }: TreeListProps): import("react").JSX.Element;
/** Общее у вкладки и шапки группы: метка в колонке меток, значки, кнопки и состояния строки. */
interface TreeLineProps {
    /** Метка строки в колонке меток (нужен gutter у TreeList) — в рамке RowKey. */
    rowKey?: ReactNode;
    /** Готовая метка в колонке меток без обёртки (своя метка приложения). Если задана, rowKey не рисуется. */
    lead?: ReactNode;
    /** Значки состояния справа, видны всегда (звук, автообновление). */
    marks?: ReactNode;
    /** Кнопки справа (закрыть, добавить) — под курсором и в фокусе. */
    side?: ReactNode;
    /** Текущая: selected-bg и полоса accent у края. */
    current?: boolean;
    /** Выделена вместе с другими (Ctrl+щелчок): пластина 20%. */
    picked?: boolean;
    /** Строку тащат: бледная. */
    ghost?: boolean;
    /** Видна во второй панели split view: как текущая, но тише — selected-bg и серая полоса у края. */
    shown?: boolean;
}
export interface TreeRowProps extends HTMLAttributes<HTMLDivElement>, TreeLineProps {
    /** Значок 16px (фавиконка). */
    icon?: ReactNode;
    /** В архиве (Bookshelf): бледная 60%; под курсором, текущая, выделенная и в фокусе — полная. Не ghost (тащат) и не gone у RowTitle (объекта нет). */
    muted?: boolean;
    /** Сюда бросают: заливка пластиной 30%. */
    dropTarget?: boolean;
    ref?: Ref<HTMLDivElement>;
}
/** Строка дерева: вкладка. Внутри раскрытой TreeGroup получает отступ и направляющую цветом группы. */
export declare function TreeRow({ rowKey, lead, icon, marks, side, current, picked, ghost, shown, muted, dropTarget, className, children, ...rest }: TreeRowProps): import("react").JSX.Element;
export interface TreeGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'>, TreeLineProps {
    /** Имя группы в пилюле. */
    name: ReactNode;
    /** Число вкладок — внутри пилюли, после имени. */
    count?: ReactNode;
    /** Цвет группы из палитры приложения, как есть: заливка пилюли и направляющая. В светлой теме пакет сам делает его светлее и сочнее. */
    color: string;
    /** Цвет текста на пилюле. По умолчанию #1a1a1a в тёмной теме и белый в светлой. */
    textColor?: string;
    expanded?: boolean;
    /** Щелчок по шапке (кроме пилюли, если задан onPillClick) — например, встать на группу. */
    onHeadClick?: HTMLAttributes<HTMLDivElement>['onClick'];
    /** Щелчок по пилюле — свернуть / раскрыть. До шапки не доходит. Не задан — пилюля часть шапки. */
    onPillClick?: (e: MouseEvent<HTMLSpanElement>) => void;
    /** Свойства шапки (обработчики перетаскивания, контекстное меню, data-*). */
    headProps?: HTMLAttributes<HTMLDivElement>;
    /** Переименование прямо в пилюле: свойства поля (value, onChange, onKeyDown, onBlur…). Пока задано — вместо имени поле. */
    rename?: InputHTMLAttributes<HTMLInputElement> & {
        ref?: Ref<HTMLInputElement>;
    };
    /** Сюда бросают перетаскиваемую вкладку: шапка залита пластиной 30% (без рамки). */
    dropTarget?: boolean;
    ref?: Ref<HTMLDivElement>;
}
/** Группа вкладок: шапка с пилюлей (шеврон, имя, счётчик) и, если раскрыта, вкладки под ней с направляющей.
 *  Шапка — такая же строка, как вкладка: метка, значки (marks), кнопки (side), состояния current / picked / ghost. */
export declare function TreeGroup({ name, count, color, textColor, expanded, rowKey, lead, marks, side, current, picked, ghost, shown, onHeadClick, onPillClick, headProps, rename, dropTarget, className, style, children, ...rest }: TreeGroupProps): import("react").JSX.Element;
export interface TreeSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, TreeLineProps {
    /** Название раздела («Archive») — заглавными в язычке-пластине. */
    title: ReactNode;
    /** Число строк — после названия, через «·». */
    count?: ReactNode;
    expanded?: boolean;
    /** Щелчок по шапке — обычно свернуть / раскрыть (и встать на раздел). */
    onHeadClick?: HTMLAttributes<HTMLDivElement>['onClick'];
    /** Свойства шапки (обработчики перетаскивания, контекстное меню, data-*). */
    headProps?: HTMLAttributes<HTMLDivElement>;
    /** Сюда бросают: шапка залита пластиной 30%. */
    dropTarget?: boolean;
    ref?: Ref<HTMLDivElement>;
}
/** Сворачиваемый раздел дерева («Archive · 12» внизу Bookshelf): шапка — строка дерева с язычком-пластиной (шеврон, название, число),
 *  как GroupTitle; под ней, если раскрыт, строки без отступа. Состояния шапки — как у строки: current, picked, ghost, dropTarget. */
export declare function TreeSection({ title, count, expanded, rowKey, lead, marks, side, current, picked, ghost, shown, onHeadClick, headProps, dropTarget, className, children, ...rest }: TreeSectionProps): import("react").JSX.Element;
export interface TreeEmptyProps extends HTMLAttributes<HTMLDivElement> {
    /** Сюда бросают (пустой список или группа — цель): заливка пластиной 30%. */
    dropTarget?: boolean;
    ref?: Ref<HTMLDivElement>;
}
/** Пустая строка дерева: «Every reading is in a group», «Drop readings here». Ниже обычной, текст 12px text-dim, под курсором не подсвечивается.
 *  Внутри TreeGroup — с отступом и направляющей, как вкладка. */
export declare function TreeEmpty({ dropTarget, className, children, ...rest }: TreeEmptyProps): import("react").JSX.Element;
/** Место, куда встанет перетаскиваемая строка: черта 3px accent. Ставится между строками (и внутри группы). */
export declare function TreeDrop({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export interface TreeNewRowProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** Значок слева (плюс). */
    icon?: ReactNode;
    /** Сочетание клавиш — видно под курсором. */
    keys?: ReactNode[];
    ref?: Ref<HTMLButtonElement>;
}
/** Последняя строка дерева «New Tab»: голая кнопка, под курсором — пластина со срезами и клавиши. */
export declare function TreeNewRow({ icon, keys, className, children, type, ...rest }: TreeNewRowProps): import("react").JSX.Element;
export {};
