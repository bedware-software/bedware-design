import type { HTMLAttributes, ReactNode } from 'react';
export interface OverrideNoteProps extends HTMLAttributes<HTMLDivElement> {
    /** Кто перекрывает, родом: extension, remapper. Даёт текст «Overridden by …». */
    by: ReactNode;
    /** Свой текст вместо «Overridden by {by}». */
    label?: ReactNode;
    /** Значок того, кто перекрывает (16px): иконка расширения. */
    icon?: ReactNode;
    /** Справа: кнопка действия, обычно `<Button size="sm">Manage</Button>`. */
    action?: ReactNode;
    /** warning — настройку перекрыли снаружи (по умолчанию); success — снаружи её усиливают («Vimperium superpowers …»): зелёная кромка и значок-щит. */
    tone?: 'warning' | 'success';
}
/** Пометка «настройку перекрыл кто-то снаружи»: полоса под строкой настройки.
 *  Детьми — кто именно или каким значением: имя расширения, клавиши. Последним ребёнком PanelRow встаёт под всю строку. */
export declare function OverrideNote({ by, label, icon, action, tone, className, children, ...rest }: OverrideNoteProps): import("react").JSX.Element;
