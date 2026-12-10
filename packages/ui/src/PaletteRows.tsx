import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { Kbd } from './Kbd'
import { cx } from './util'

export interface RowKeyProps extends HTMLAttributes<HTMLSpanElement> {
  /** Тише обычной: номер строки, а не метка, которую набирают. */
  quiet?: boolean
}

/** Клавиша строки списка: цифра быстрого запуска или метка. */
export function RowKey({ quiet, className, ...rest }: RowKeyProps) {
  return <span aria-hidden="true" className={cx('bw-rowkey', quiet && 'bw-rowkey--quiet', className)} {...rest} />
}

export interface ResultRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode
  subtitle?: ReactNode
  /** Значок 18px в плитке 32px. */
  icon?: ReactNode
  /** Готовая картинка 32px (значок приложения) вместо значка в плитке. */
  imageSrc?: string
  /** Маленький значок 9px на углу плитки. */
  corner?: ReactNode
  /** Короткое имя команды рядом с заголовком — то, что набирают. */
  alias?: ReactNode
  /** Пояснение у правого края — то, что сообщают (к какому приложению относится). */
  note?: ReactNode
  /** Цифра 1–9, которой строка запускается сразу; стоит у левого края окна. */
  numberHint?: number
  selected?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Высокая строка результата палитры: значок, заголовок, подзаголовок. */
export function ResultRow({ title, subtitle, icon, imageSrc, corner, alias, note, numberHint, selected = false, className, ...rest }: ResultRowProps) {
  return (
    <div role="option" aria-selected={selected} className={cx('bw-result', className)} {...rest}>
      {numberHint !== undefined && <RowKey>{numberHint}</RowKey>}
      {(icon || imageSrc) && (
        <div className={cx('bw-result__icon', imageSrc && 'bw-result__icon--image')}>
          {imageSrc ? <img src={imageSrc} alt="" draggable={false} /> : icon}
          {corner && <span aria-hidden="true" className="bw-result__corner">{corner}</span>}
        </div>
      )}
      <div className="bw-result__body">
        <div className="bw-result__line">
          <span className="bw-result__title">{title}</span>
          {alias && <Kbd>{alias}</Kbd>}
        </div>
        {subtitle && <div className="bw-result__sub">{subtitle}</div>}
      </div>
      {note && <span className="bw-result__note">{note}</span>}
    </div>
  )
}

export interface CommandRowProps extends HTMLAttributes<HTMLDivElement> {
  /** Клавиша строки слева: метка для набора или номер. Колонка есть всегда, чтобы подпись не прыгала. */
  rowKey?: ReactNode
  /** Клавиша строки — только номер (тише). */
  rowKeyQuiet?: boolean
  /** Сочетание клавиш команды справа. */
  keys?: ReactNode[]
  selected?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Плотная строка команды: клавиша строки, подпись, сочетание клавиш. */
export function CommandRow({ rowKey, rowKeyQuiet, keys, selected = false, className, children, ...rest }: CommandRowProps) {
  return (
    <div role="option" aria-selected={selected} className={cx('bw-command', className)} {...rest}>
      {rowKey !== undefined && <span className="bw-command__cap"><RowKey quiet={rowKeyQuiet}>{rowKey}</RowKey></span>}
      <span className="bw-command__label">{children}</span>
      {keys && keys.length > 0 && <span className="bw-command__keys">{keys.map((key, i) => <Kbd key={i}>{key}</Kbd>)}</span>}
    </div>
  )
}

export interface ListRowProps extends HTMLAttributes<HTMLDivElement> {
  /** Клавиша строки у левого края: метка для набора или номер (как у CommandRow). */
  rowKey?: ReactNode
  /** Значок 16px слева; в строке с подписью (subtitle) — значок 14–16px в плитке 32px со срезами. */
  icon?: ReactNode
  /** Подпись под заголовком: строка становится двухстрочной (48px), значок — в плитке, кнопки side — под курсором, на выбранной и в фокусе. */
  subtitle?: ReactNode
  /** Строка раскрывает запись под собой: шеврон справа, aria-expanded. undefined — не раскрывается. */
  expanded?: boolean
  /** Пояснение у правого края. */
  note?: ReactNode
  /** Элементы управления справа (IconButton size={24}). */
  side?: ReactNode
  selected?: boolean
  ref?: Ref<HTMLDivElement>
}

const CHEVRON = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>

/** Строка списка. Без subtitle — плотная 32px: значок, подпись в одну строку с обрезкой, пояснение справа.
 *  С subtitle — в две строки: плитка со значком, заголовок и подпись под ним (сохранённые пароли, записи с подробностями).
 *  Вне списка с выбором передайте свой role (например role="listitem") — он заменит role="option". */
export function ListRow({ rowKey, icon, subtitle, expanded, note, side, selected = false, className, children, ...rest }: ListRowProps) {
  const two = subtitle !== undefined && subtitle !== null
  return (
    <div role="option" aria-selected={selected} aria-expanded={expanded} className={cx('bw-listrow', two && 'bw-listrow--two', className)} {...rest}>
      {rowKey !== undefined && <RowKey>{rowKey}</RowKey>}
      {icon && <span className={two ? 'bw-listrow__tile' : 'bw-listrow__icon'}>{icon}</span>}
      {two
        ? <span className="bw-listrow__body"><span className="bw-listrow__label">{children}</span><span className="bw-listrow__sub">{subtitle}</span></span>
        : <span className="bw-listrow__label">{children}</span>}
      {note && <span className="bw-listrow__note">{note}</span>}
      {expanded !== undefined && <span className="bw-listrow__chevron">{CHEVRON}</span>}
      {side && <span className="bw-listrow__side">{side}</span>}
    </div>
  )
}

/** Заголовок группы над строками списка: ярлык-пластина. */
export function GroupTitle({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div role="presentation" className={cx('bw-group-title', className)} {...rest}><span>{children}</span></div>
}
