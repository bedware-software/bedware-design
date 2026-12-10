import type { HTMLAttributes } from 'react'
import type { VimMode } from './mode'

export interface VimModeLabelProps extends HTMLAttributes<HTMLSpanElement> {
  mode: VimMode
  /** outline — COMMAND обведён цветом акцента; quiet (по умолчанию) — тихая серая плашка. INSERT — пластина в обоих. */
  indicator?: 'quiet' | 'outline'
}

/** Метка режима Vim: COMMAND / INSERT. Ширина одна в обоих режимах — смена режима не сдвигает соседей.
 *  На жёлтой пластине (`.bw-plate-area`, строка INSERT светлой темы) INSERT вывернута: чёрная с жёлтым. */
export function VimModeLabel({ mode, indicator = 'quiet', className, ...rest }: VimModeLabelProps) {
  return (
    <span className={className ? `bw-vim-mode ${className}` : 'bw-vim-mode'} data-mode={mode} data-indicator={indicator} aria-live="polite" {...rest}>
      {mode === 'insert' ? 'INSERT' : 'COMMAND'}
    </span>
  )
}
