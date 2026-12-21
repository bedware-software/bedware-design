import type { ButtonHTMLAttributes, CSSProperties, HTMLAttributes, InputHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react'
import { Kbd } from './Kbd'
import { RowKey } from './PaletteRows'
import { cx } from './util'

export interface TreeListProps extends HTMLAttributes<HTMLDivElement> {
  /** Ширина колонки меток слева в px (Vimperium: 33, в плотном — 29). В ней стоят метки строк (rowKey, lead). По умолчанию колонки нет. */
  gutter?: number
  /** lg — крупнее (Bookshelf): строки 40px, текст 13. */
  size?: 'md' | 'lg'
  /** compact — плотнее: строки 24px вместо 32 (настройка плотности приложения). */
  density?: 'normal' | 'compact'
  ref?: Ref<HTMLDivElement>
}

/** Дерево сайдбара: вкладки и группы вкладок. Внутри — TreeRow, TreeGroup, TreeDrop, TreeNewRow.
 *  Ограниченное по высоте (height, overflow: auto) — прокручивается: строки и группы не сжимаются. */
export function TreeList({ gutter, size = 'md', density = 'normal', className, style, ...rest }: TreeListProps) {
  const s = gutter !== undefined ? { ...style, '--bw-tree-gutter': `${gutter}px` } as CSSProperties : style
  return <div role="tree" className={cx('bw-tree', size === 'lg' && 'bw-tree--lg', density === 'compact' && 'bw-tree--compact', className)} style={s} {...rest} />
}

/** Общее у вкладки и шапки группы: метка в колонке меток, значки, кнопки и состояния строки. */
interface TreeLineProps {
  /** Метка строки в колонке меток (нужен gutter у TreeList) — в рамке RowKey. */
  rowKey?: ReactNode
  /** Готовая метка в колонке меток без обёртки (своя метка приложения). Если задана, rowKey не рисуется. */
  lead?: ReactNode
  /** Значки состояния справа, видны всегда (звук, автообновление). */
  marks?: ReactNode
  /** Кнопки справа (закрыть, добавить) — под курсором и в фокусе. */
  side?: ReactNode
  /** Текущая: selected-bg и полоса accent у края. */
  current?: boolean
  /** Выделена вместе с другими (Ctrl+щелчок): пластина 20%. */
  picked?: boolean
  /** Строку тащат: бледная. */
  ghost?: boolean
  /** Видна во второй панели split view: как текущая, но тише — selected-bg и серая полоса у края. */
  shown?: boolean
}

function lineAttrs({ current, picked }: TreeLineProps) {
  return { 'aria-current': current || undefined, 'aria-selected': picked || undefined } as const
}

function Lead({ rowKey, lead }: TreeLineProps) {
  if (lead !== undefined && lead !== null) return <span className="bw-tree-row__lead">{lead}</span>
  return rowKey !== undefined ? <RowKey>{rowKey}</RowKey> : null
}

function Tail({ marks, side }: TreeLineProps) {
  return <>
    {marks && <span className="bw-tree-row__marks">{marks}</span>}
    {side && <span className="bw-tree-row__side">{side}</span>}
  </>
}

export interface TreeRowProps extends HTMLAttributes<HTMLDivElement>, TreeLineProps {
  /** Значок 16px (фавиконка). */
  icon?: ReactNode
  /** В архиве (Bookshelf): бледная 60%; под курсором, текущая, выделенная и в фокусе — полная. Не ghost (тащат) и не gone у RowTitle (объекта нет). */
  muted?: boolean
  /** Сюда бросают: заливка пластиной 30%. */
  dropTarget?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Строка дерева: вкладка. Внутри раскрытой TreeGroup получает отступ и направляющую цветом группы. */
export function TreeRow({ rowKey, lead, icon, marks, side, current, picked, ghost, shown, muted, dropTarget, className, children, ...rest }: TreeRowProps) {
  return (
    <div role="treeitem" {...lineAttrs({ current, picked })} className={cx('bw-tree-row', ghost && 'bw-tree-row--ghost', shown && 'bw-tree-row--shown', muted && 'bw-tree-row--muted', dropTarget && 'bw-tree-row--drop', className)} {...rest}>
      <Lead rowKey={rowKey} lead={lead} />
      {icon && <span className="bw-tree-row__icon">{icon}</span>}
      <span className="bw-tree-row__label">{children}</span>
      <Tail marks={marks} side={side} />
    </div>
  )
}

const CHEVRON_DOWN = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
const CHEVRON_RIGHT = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>

export interface TreeGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'>, TreeLineProps {
  /** Имя группы в пилюле. */
  name: ReactNode
  /** Число вкладок — внутри пилюли, после имени. */
  count?: ReactNode
  /** Цвет группы из палитры приложения, как есть: заливка пилюли и направляющая. В светлой теме пакет сам делает его светлее и сочнее. */
  color: string
  /** Цвет текста на пилюле. По умолчанию #1a1a1a в тёмной теме и белый в светлой. */
  textColor?: string
  expanded?: boolean
  /** Щелчок по шапке (кроме пилюли, если задан onPillClick) — например, встать на группу. */
  onHeadClick?: HTMLAttributes<HTMLDivElement>['onClick']
  /** Щелчок по пилюле — свернуть / раскрыть. До шапки не доходит. Не задан — пилюля часть шапки. */
  onPillClick?: (e: MouseEvent<HTMLSpanElement>) => void
  /** Свойства шапки (обработчики перетаскивания, контекстное меню, data-*). */
  headProps?: HTMLAttributes<HTMLDivElement>
  /** Переименование прямо в пилюле: свойства поля (value, onChange, onKeyDown, onBlur…). Пока задано — вместо имени поле. */
  rename?: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }
  /** Сюда бросают перетаскиваемую вкладку: шапка залита пластиной 30% (без рамки). */
  dropTarget?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Группа вкладок: шапка с пилюлей (шеврон, имя, счётчик) и, если раскрыта, вкладки под ней с направляющей.
 *  Шапка — такая же строка, как вкладка: метка, значки (marks), кнопки (side), состояния current / picked / ghost. */
export function TreeGroup({ name, count, color, textColor, expanded = false, rowKey, lead, marks, side, current, picked, ghost, shown, onHeadClick, onPillClick, headProps, rename, dropTarget, className, style, children, ...rest }: TreeGroupProps) {
  const s = { ...style, '--bw-tree-group-base': color, ...(textColor ? { '--bw-tree-group-ink': textColor } : {}) } as CSSProperties
  const pillClick = onPillClick && ((e: MouseEvent<HTMLSpanElement>) => { e.stopPropagation(); onPillClick(e) })
  return (
    <div className={cx('bw-tree-group', className)} style={s} {...rest}>
      <div role="treeitem" aria-expanded={expanded} {...lineAttrs({ current, picked })} onClick={onHeadClick} {...headProps}
        className={cx('bw-tree-row', 'bw-tree-group__head', dropTarget && 'bw-tree-group__head--drop', ghost && 'bw-tree-row--ghost', shown && 'bw-tree-row--shown', headProps?.className)}>
        <Lead rowKey={rowKey} lead={lead} />
        <span className={cx('bw-tree-group__pill', pillClick && 'bw-tree-group__pill--toggle')} onClick={pillClick}>
          {expanded ? CHEVRON_DOWN : CHEVRON_RIGHT}
          {rename
            ? <input aria-label="Имя группы" autoFocus {...rename} className={cx('bw-tree-group__input', rename.className)} onClick={(e) => { e.stopPropagation(); rename.onClick?.(e) }} />
            : <span className="bw-tree-group__name">{name}</span>}
          {count !== undefined && count !== null && <span className="bw-tree-group__count">{count}</span>}
        </span>
        <span className="bw-tree-row__fill" />
        <Tail marks={marks} side={side} />
      </div>
      {expanded && children && <div role="group" className="bw-tree-group__kids">{children}</div>}
    </div>
  )
}

export interface TreeSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, TreeLineProps {
  /** Название раздела («Archive») — заглавными в язычке-пластине. */
  title: ReactNode
  /** Число строк — после названия, через «·». */
  count?: ReactNode
  expanded?: boolean
  /** Щелчок по шапке — обычно свернуть / раскрыть (и встать на раздел). */
  onHeadClick?: HTMLAttributes<HTMLDivElement>['onClick']
  /** Свойства шапки (обработчики перетаскивания, контекстное меню, data-*). */
  headProps?: HTMLAttributes<HTMLDivElement>
  /** Сюда бросают: шапка залита пластиной 30%. */
  dropTarget?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Сворачиваемый раздел дерева («Archive · 12» внизу Bookshelf): шапка — строка дерева с язычком-пластиной (шеврон, название, число),
 *  как GroupTitle; под ней, если раскрыт, строки без отступа. Состояния шапки — как у строки: current, picked, ghost, dropTarget. */
export function TreeSection({ title, count, expanded = false, rowKey, lead, marks, side, current, picked, ghost, shown, onHeadClick, headProps, dropTarget, className, children, ...rest }: TreeSectionProps) {
  return (
    <div className={cx('bw-tree-section', className)} {...rest}>
      <div role="treeitem" aria-expanded={expanded} {...lineAttrs({ current, picked })} onClick={onHeadClick} {...headProps}
        className={cx('bw-tree-row', 'bw-tree-section__head', dropTarget && 'bw-tree-row--drop', ghost && 'bw-tree-row--ghost', shown && 'bw-tree-row--shown', headProps?.className)}>
        <Lead rowKey={rowKey} lead={lead} />
        <span className="bw-tree-section__tab">
          {expanded ? CHEVRON_DOWN : CHEVRON_RIGHT}
          <span>{title}{count !== undefined && count !== null && <> · {count}</>}</span>
        </span>
        <span className="bw-tree-row__fill" />
        <Tail marks={marks} side={side} />
      </div>
      {expanded && children && <div role="group" className="bw-tree-section__kids">{children}</div>}
    </div>
  )
}

export interface TreeEmptyProps extends HTMLAttributes<HTMLDivElement> {
  /** Сюда бросают (пустой список или группа — цель): заливка пластиной 30%. */
  dropTarget?: boolean
  ref?: Ref<HTMLDivElement>
}

/** Пустая строка дерева: «Every reading is in a group», «Drop readings here». Ниже обычной, текст 12px text-dim, под курсором не подсвечивается.
 *  Внутри TreeGroup — с отступом и направляющей, как вкладка. */
export function TreeEmpty({ dropTarget, className, children, ...rest }: TreeEmptyProps) {
  return (
    <div role="presentation" className={cx('bw-tree-row', 'bw-tree-empty', dropTarget && 'bw-tree-row--drop', className)} {...rest}>
      <span className="bw-tree-row__label">{children}</span>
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
