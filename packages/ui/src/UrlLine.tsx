import type { HTMLAttributes, Ref } from 'react'
import { cx } from './util'

export interface UrlLineProps extends HTMLAttributes<HTMLDivElement> {
  /** insert — режим ввода: в тёмной теме линия 2px цвета пластины, в светлой вся строка — жёлтая пластина. */
  mode?: 'command' | 'insert'
  /** На саму строку: приложению нужна её позиция (React 19 передаёт ref как обычное свойство). */
  ref?: Ref<HTMLDivElement>
}

/** Адресная строка линией: ни рамки, ни заливки — линия под строкой. Внутри — что угодно:
 *  кнопки-значки без рамки, `<input className="bw-urlline__input">`, метка режима `VimModeLabel`. */
export function UrlLine({ mode = 'command', className, children, ...rest }: UrlLineProps) {
  return <div className={cx('bw-urlline', className)} data-mode={mode} {...rest}>{children}</div>
}
