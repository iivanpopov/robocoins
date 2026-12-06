import type { ReactNode } from 'react'

import { cn } from '#/lib/cn'

import styles from './visual-picker.module.css'

export type VisualPickerLayout = 'avatar' | 'effect'

export interface VisualPickerGridProps {
  label: string
  layout?: VisualPickerLayout
  className?: string
  children: ReactNode
}

const VisualPickerGrid = ({
  layout = 'effect',
  label,
  className,
  children,
}: VisualPickerGridProps) => {
  return (
    <div
      role="group"
      aria-label={label}
      data-layout={layout}
      className={cn(styles.grid, className)}
    >
      {children}
    </div>
  )
}

export interface VisualPickerTileProps {
  label: string
  layout?: VisualPickerLayout
  isSelected?: boolean
  isLocked?: boolean
  isDisabled?: boolean
  status?: ReactNode
  children: ReactNode
  onClick?: () => void
}

const VisualPickerTile = (props: VisualPickerTileProps) => {
  const layout = props.layout ?? 'effect'

  const content = (
    <>
      <span className={styles.media}>{props.children}</span>
      {layout !== 'avatar' && <span className={styles.label}>{props.label}</span>}
      {!!props.status && <span className={styles.status}>{props.status}</span>}
    </>
  )

  if (props.isLocked) {
    return (
      <div className={styles.tile} data-layout={layout} data-locked="true" aria-disabled="true">
        {content}
      </div>
    )
  }

  return (
    <button
      type="button"
      className={styles.tile}
      data-layout={layout}
      data-selected={props.isSelected || undefined}
      aria-pressed={props.isSelected}
      aria-label={props.label}
      disabled={props.isDisabled}
      onClick={props.onClick}
    >
      {content}
    </button>
  )
}

export const VisualPicker = {
  Grid: VisualPickerGrid,
  Tile: VisualPickerTile,
}
