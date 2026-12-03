import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './util'

export interface OverrideNoteProps extends HTMLAttributes<HTMLDivElement> {
  /** Кто перекрывает, родом: extension, remapper. Даёт текст «Overridden by …». */
  by: ReactNode
  /** Свой текст вместо «Overridden by {by}». */
  label?: ReactNode
  /** Значок того, кто перекрывает (16px): иконка расширения. */
  icon?: ReactNode
  /** Справа: кнопка действия, обычно `<Button size="sm">Manage</Button>`. */
  action?: ReactNode
}

/** Пометка «настройку перекрыл кто-то снаружи»: полоса под строкой настройки.
 *  Детьми — кто именно или каким значением: имя расширения, клавиши. Последним ребёнком PanelRow встаёт под всю строку. */
export function OverrideNote({ by, label, icon, action, className, children, ...rest }: OverrideNoteProps) {
  return (
    <div role="note" className={cx('bw-override', className)} {...rest}>
      <span className="bw-override__icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>
      </span>
      {label ?? <>Overridden by {by}</>}
      {(icon || children) && <span className="bw-override__who">{icon}{children}</span>}
      {action && <span className="bw-override__action">{action}</span>}
    </div>
  )
}
