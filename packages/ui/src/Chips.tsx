import type { HTMLAttributes, ReactNode } from 'react'
import type { SegmentedOption } from './Segmented'
import { cx } from './util'

export type ChipsOption<T> = SegmentedOption<T>

export interface ChipsProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Включённые варианты; порядок в ответе — порядок `options`. */
  value: ReadonlyArray<T>
  options: ReadonlyArray<ChipsOption<T>>
  onChange: (value: T[]) => void
  /** Что выбирается — для экранных дикторов. */
  label: string
  /** Сколько вариантов должно остаться включёнными (по умолчанию 1): последний включённый не выключается. */
  min?: number
  /** Подсказка на варианте, который нельзя выключить. */
  keepTitle?: string
  /** false — варианты вне порядка Tab (tabindex=-1): когда клавиатуру ведёт само приложение. */
  tabbable?: boolean
  /** Весь выбор выключен: варианты не нажимаются, включённые — в штриховку. */
  disabled?: boolean
  children?: ReactNode
}

/** Выбор нескольких из нескольких: фишки в общей подложке с рамкой и срезами, включённая — пластина.
 *  Галочки нет: ширина фишки при включении не меняется (решение 2026-12-10). */
export function Chips<T extends string>({ value, options, onChange, label, min = 1, keepTitle, tabbable = true, disabled, className, ...rest }: ChipsProps<T>) {
  const on = new Set(value)
  return (
    <div role="group" aria-label={label} aria-disabled={disabled || undefined} className={cx('bw-chips', className)} {...rest}>
      {options.map(({ value: option, label: text, icon, title, attrs }) => {
        const checked = on.has(option)
        const keep = checked && on.size <= min
        return (
          <button
            key={option}
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-disabled={keep || undefined}
            title={keep && keepTitle ? keepTitle : title}
            disabled={disabled}
            tabIndex={tabbable ? undefined : -1}
            {...attrs}
            onClick={() => {
              if (keep) return
              onChange(options.map((o) => o.value).filter((v) => (v === option ? !checked : on.has(v))))
            }}
            className="bw-chips__opt"
          >
            {icon && <span className="bw-btn__icon">{icon}</span>}
            {text}
          </button>
        )
      })}
    </div>
  )
}
