import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode, Ref } from 'react';
export interface TreeListProps extends HTMLAttributes<HTMLDivElement> {
    /** Ширина колонки меток слева в px (Vimperium: 33). В ней стоят метки строк (rowKey). По умолчанию колонки нет. */
    gutter?: number;
    /** lg — крупнее (Bookshelf): строки 40px, текст 13. */
    size?: 'md' | 'lg';
    ref?: Ref<HTMLDivElement>;
}
/** Дерево сайдбара: вкладки и группы вкладок. Внутри — TreeRow, TreeGroup, TreeDrop, TreeNewRow. */
export declare function TreeList({ gutter, size, className, style, ...rest }: TreeListProps): import("react").JSX.Element;
export interface TreeRowProps extends HTMLAttributes<HTMLDivElement> {
    /** Метка строки в колонке меток (нужен gutter у TreeList). */
    rowKey?: ReactNode;
    /** Значок 16px (фавиконка). */
    icon?: ReactNode;
    /** Кнопки справа (закрыть) — под курсором и в фокусе. */
    side?: ReactNode;
    /** Текущая (открытая) вкладка: selected-bg и полоса accent у края. */
    current?: boolean;
    /** Выделена вместе с другими (Ctrl+щелчок): пластина 20%. */
    picked?: boolean;
    /** Строку тащат: бледная. */
    ghost?: boolean;
    ref?: Ref<HTMLDivElement>;
}
/** Строка дерева: вкладка. Внутри раскрытой TreeGroup получает отступ и направляющую цветом группы. */
export declare function TreeRow({ rowKey, icon, side, current, picked, ghost, className, children, ...rest }: TreeRowProps): import("react").JSX.Element;
export interface TreeGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
    /** Имя группы в пилюле. */
    name: ReactNode;
    /** Число вкладок — внутри пилюли, после имени. */
    count?: ReactNode;
    /** Цвет группы из палитры приложения, как есть: заливка пилюли и направляющая. В светлой теме пакет сам делает его светлее и сочнее. */
    color: string;
    /** Цвет текста на пилюле. По умолчанию #1a1a1a в тёмной теме и белый в светлой. */
    textColor?: string;
    expanded?: boolean;
    /** Метка шапки в колонке меток. */
    rowKey?: ReactNode;
    /** Щелчок по шапке (свернуть / раскрыть). */
    onHeadClick?: HTMLAttributes<HTMLDivElement>['onClick'];
    /** Свойства шапки (обработчики перетаскивания, контекстное меню, data-*). */
    headProps?: HTMLAttributes<HTMLDivElement>;
    /** Переименование прямо в пилюле: свойства поля (value, onChange, onKeyDown, onBlur…). Пока задано — вместо имени поле. */
    rename?: InputHTMLAttributes<HTMLInputElement> & {
        ref?: Ref<HTMLInputElement>;
    };
    /** Сюда бросают перетаскиваемую вкладку: шапка залита пластиной 30%. */
    dropTarget?: boolean;
    ref?: Ref<HTMLDivElement>;
}
/** Группа вкладок: шапка с пилюлей (шеврон, имя, счётчик) и, если раскрыта, вкладки под ней с направляющей. */
export declare function TreeGroup({ name, count, color, textColor, expanded, rowKey, onHeadClick, headProps, rename, dropTarget, className, style, children, ...rest }: TreeGroupProps): import("react").JSX.Element;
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
