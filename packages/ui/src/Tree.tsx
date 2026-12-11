import type { ButtonHTMLAttributes, CSSProperties, HTMLAttributes, InputHTMLAttributes, ReactNode, Ref } from 'react'
import { Kbd } from './Kbd'
import { RowKey } from './PaletteRows'
import { cx } from './util'

export interface TreeListProps extends HTMLAttributes<HTMLDivElement> {
  /** Ширина колонки меток слева в px (Vimperium: 33). В ней стоят метки строк (rowKey). По умолчанию колонки нет. */
  gutter?: number
  /** lg — крупнее (Bookshelf): строки 40px, текст 13. */
  size?: 'md' | 'lg'
  ref?: Ref<HTMLDivElement>
}

/** Дерево сайдбара: вкладки и группы вкладок. Внутри — TreeRow, TreeGroup, TreeDrop, TreeNewRow. */
export function TreeList({ gutter, size = 'md', className, style, ...rest }: TreeListProps) {
  const s = gutter !== undefined ? { ...style, '--bw-tree-gutter': `${gutter}px` } as CSSProperties : style
  return <div role="tree" className={cx('bw-tree', size === 'lg' && 'bw-tree--lg', className)} style={s} {...rest} />
}

export interface TreeRowProps extends HTMLAttributes<HTMLDivElement> {
  /** Метка строки в колонке меток (нужен gutter у TreeList). */
  rowKey?: ReactNode
  /** Значок 16px (фавиконка). */
  icon?: ReactNode
  /** Кнопки справа (закрыть) — под курсором и в фокусе. */
  side?: ReactNode
  /** Текущая (открытая) вкладка: selected-bg и полоса accent у края. */
  current?: boolean
  /** Выделена вместе с другими (Ctrl+щелчок): пластина 20%. */
  picked?: boolean
  /** Строку тащат: бледная. */
  ghost?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Строка дерева: вкладка. Внутри раскрытой TreeGroup получает отступ и направляющую цветом группы. */
export function TreeRow({ rowKey, icon, side, current, picked, ghost, className, children, ...rest }: TreeRowProps) {
  return (
    <div role="treeitem" aria-current={current || undefined} aria-selected={picked || undefined} className={cx('bw-tree-row', ghost && 'bw-tree-row--ghost', className)} {...rest}>
      {rowKey !== undefined && <RowKey>{rowKey}</RowKey>}
      {icon && <span className="bw-tree-row__icon">{icon}</span>}
      <span className="bw-tree-row__label">{children}</span>
      {side && <span className="bw-tree-row__side">{side}</span>}
    </div>
  )
}

const CHEVRON_DOWN = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
const CHEVRON_RIGHT = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>

export interface TreeGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** Имя группы в пилюле. */
  name: ReactNode
  /** Число вкладок — внутри пилюли, после имени. */
  count?: ReactNode
  /** Цвет группы из палитры приложения, как есть: заливка пилюли и направляющая. В светлой теме пакет сам делает его светлее и сочнее. */
  color: string
  /** Цвет текста на пилюле. По умолчанию #1a1a1a в тёмной теме и белый в светлой. */
  textColor?: string
  expanded?: boolean
  /** Метка шапки в колонке меток. */
  rowKey?: ReactNode
  /** Щелчок по шапке (свернуть / раскрыть). */
  onHeadClick?: HTMLAttributes<HTMLDivElement>['onClick']
  /** Свойства шапки (обработчики перетаскивания, контекстное меню, data-*). */
  headProps?: HTMLAttributes<HTMLDivElement>
  /** Переименование прямо в пилюле: свойства поля (value, onChange, onKeyDown, onBlur…). Пока задано — вместо имени поле. */
  rename?: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }
  /** Сюда бросают перетаскиваемую вкладку: шапка залита пластиной 30%. */
  dropTarget?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Группа вкладок: шапка с пилюлей (шеврон, имя, счётчик) и, если раскрыта, вкладки под ней с направляющей. */
export function TreeGroup({ name, count, color, textColor, expanded = false, rowKey, onHeadClick, headProps, rename, dropTarget, className, style, children, ...rest }: TreeGroupProps) {
  const s = { ...style, '--bw-tree-group-base': color, ...(textColor ? { '--bw-tree-group-ink': textColor } : {}) } as CSSProperties
  return (
    <div className={cx('bw-tree-group', className)} style={s} {...rest}>
      <div role="treeitem" aria-expanded={expanded} onClick={onHeadClick} {...headProps} className={cx('bw-tree-row', 'bw-tree-group__head', dropTarget && 'bw-tree-group__head--drop', headProps?.className)}>
        {rowKey !== undefined && <RowKey>{rowKey}</RowKey>}
        <span className="bw-tree-group__pill">
          {expanded ? CHEVRON_DOWN : CHEVRON_RIGHT}
          {rename
            ? <input aria-label="Имя группы" autoFocus {...rename} className={cx('bw-tree-group__input', rename.className)} onClick={(e) => { e.stopPropagation(); rename.onClick?.(e) }} />
            : <span className="bw-tree-group__name">{name}</span>}
          {count !== undefined && count !== null && <span className="bw-tree-group__count">{count}</span>}
        </span>
      </div>
      {expanded && children && <div role="group" className="bw-tree-group__kids">{children}</div>}
    </div>
  )
}

/** Место, куда встанет перетаскиваемая строка: черта 3px accent. Ставится между строками (и внутри группы). */
export function TreeDrop({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div role="presentation" className={cx('bw-tree-drop', className)} {...rest} />
}

export interface TreeNewRowProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Значок слева (плюс). */
  icon?: ReactNode
  /** Сочетание клавиш — видно под курсором. */
  keys?: ReactNode[]
  ref?: Ref<HTMLButtonElement>
}

/** Последняя строка дерева «New Tab»: голая кнопка, под курсором — пластина со срезами и клавиши. */
export function TreeNewRow({ icon, keys, className, children, type = 'button', ...rest }: TreeNewRowProps) {
  return (
    <button type={type} className={cx('bw-tree-row', 'bw-tree-new', className)} {...rest}>
      {icon && <span className="bw-tree-row__icon">{icon}</span>}
      <span className="bw-tree-row__label">{children}</span>
      {keys && keys.length > 0 && <span className="bw-tree-new__keys">{keys.map((k, i) => <Kbd key={i}>{k}</Kbd>)}</span>}
    </button>
  )
}
