import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, Ref } from 'react'
import { cx } from './util'

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /** Где стоит клавиша: на поле ввода или на кнопке. Внутри Button вид «на кнопке» включается сам. */
  on?: 'field' | 'button'
}

/** Одна клавиша. */
export function Kbd({ on, className, ...rest }: KbdProps) {
  return <kbd className={cx('bw-kbd', on === 'field' && 'bw-kbd--on-field', on === 'button' && 'bw-kbd--on-button', className)} {...rest} />
}

/** Подсказка «подпись + клавиши» для полосы подсказок. Без клавиш не рисуется. */
export function Hint({ label, keys }: { label: ReactNode; keys: ReactNode[] }) {
  if (keys.length === 0) return null
  return (
    <span className="bw-hint">
      {label}
      {keys.map((key, i) => <Kbd key={i}>{key}</Kbd>)}
    </span>
  )
}

export interface HintButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: ReactNode
  keys: ReactNode[]
  /** Значок 12px перед подписью: по нему видно, что подсказку можно нажать. */
  icon?: ReactNode
  ref?: Ref<HTMLButtonElement>
}

/** Подсказка, по которой можно щёлкнуть: то же действие, что и её клавиши. В покое — как Hint со значком,
 *  под курсором — пластина под всей подсказкой. Ставится в HintBar рядом с обычными Hint. */
export function HintButton({ label, keys, icon, className, type = 'button', ...rest }: HintButtonProps) {
  return (
    <button type={type} className={cx('bw-hint', 'bw-hint--button', className)} {...rest}>
      {icon && <span className="bw-hint__icon">{icon}</span>}
      {label}
      {keys.map((key, i) => <Kbd key={i}>{key}</Kbd>)}
    </button>
  )
}

export interface HintBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Узкие панели: подсказки переносятся на новые строки, а не обрезаются. */
  wrap?: boolean
}

/** Полоса подсказок вдоль нижнего края поверхности с клавиатурой. */
export function HintBar({ wrap = false, className, ...rest }: HintBarProps) {
  return <div className={cx('bw-hintbar', wrap && 'bw-hintbar--wrap', className)} {...rest} />
}
