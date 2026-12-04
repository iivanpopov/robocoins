import type { CSSProperties } from 'react'

import { BOARD_INDICES, BOARD_SIZE } from '../../constants'

import styles from './board-cell.module.css'

interface BoardCellProps {
  index: number
  isFilled: boolean
  flashDelay: number | undefined
  reducedMotion: boolean
}

export const BoardCell = (props: BoardCellProps) => {
  const column = props.index % BOARD_SIZE
  const hasRightDivider = column < BOARD_SIZE - 1 && !props.isFilled
  const hasBottomDivider = props.index + BOARD_SIZE < BOARD_INDICES.length && !props.isFilled
  const flashStyle =
    props.flashDelay === undefined
      ? undefined
      : ({
          '--flash-delay': `${props.flashDelay}ms`,
          '--flash-duration': props.reducedMotion ? '0ms' : '34ms',
        } as CSSProperties)

  return (
    <div
      className={styles.cell}
      data-filled={props.isFilled ? '' : undefined}
      data-right-divider={hasRightDivider ? '' : undefined}
      data-bottom-divider={hasBottomDivider ? '' : undefined}
      data-clearing={props.flashDelay === undefined ? undefined : ''}
      style={flashStyle}
    />
  )
}
