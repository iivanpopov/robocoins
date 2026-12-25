import type { CSSProperties } from "react"

import { BOARD_INDICES, BOARD_SIZE } from "../../constants"

import styles from "./board-cell.module.css"

interface BoardCellProps {
  index: number
  isFilled: boolean
  flashDelay: number | undefined
  isReducedMotion: boolean
}

export const BoardCell = ({ index, isFilled, flashDelay, isReducedMotion }: BoardCellProps) => {
  const column = index % BOARD_SIZE
  const hasRightDivider = column < BOARD_SIZE - 1 && !isFilled
  const hasBottomDivider = index + BOARD_SIZE < BOARD_INDICES.length && !isFilled
  const flashStyle: (CSSProperties & Record<`--${string}`, string>) | undefined =
    flashDelay === undefined
      ? undefined
      : {
          "--flash-delay": `${flashDelay}ms`,
          "--flash-duration": isReducedMotion ? "0ms" : "34ms",
        }

  return (
    <div
      className={styles.cell}
      data-filled={isFilled || undefined}
      data-right-divider={hasRightDivider || undefined}
      data-bottom-divider={hasBottomDivider || undefined}
      data-clearing={flashDelay !== undefined || undefined}
      style={flashStyle}
    />
  )
}
