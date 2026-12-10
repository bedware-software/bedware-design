import type { HTMLAttributes, ReactNode } from 'react';
import type { SegmentedOption } from './Segmented';
export type ChipsOption<T> = SegmentedOption<T>;
export interface ChipsProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
    /** Включённые варианты; порядок в ответе — порядок `options`. */
    value: ReadonlyArray<T>;
    options: ReadonlyArray<ChipsOption<T>>;
    onChange: (value: T[]) => void;
    /** Что выбирается — для экранных дикторов. */
    label: string;
    /** Сколько вариантов должно остаться включёнными (по умолчанию 1): последний включённый не выключается. */
    min?: number;
    /** Подсказка на варианте, который нельзя выключить. */
    keepTitle?: string;
    /** false — варианты вне порядка Tab (tabindex=-1): когда клавиатуру ведёт само приложение. */
    tabbable?: boolean;
    /** Весь выбор выключен: варианты не нажимаются, включённые — в штриховку. */
    disabled?: boolean;
    children?: ReactNode;
}
/** Выбор нескольких из нескольких: фишки в общей подложке с рамкой и срезами, включённая — пластина.
 *  Галочки нет: ширина фишки при включении не меняется (решение 2026-12-10). */
export declare function Chips<T extends string>({ value, options, onChange, label, min, keepTitle, tabbable, disabled, className, ...rest }: ChipsProps<T>): import("react").JSX.Element;
