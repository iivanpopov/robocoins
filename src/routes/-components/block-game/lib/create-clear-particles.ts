import { BOARD_SIZE } from '../constants/constants'
import type { getCompletedLines } from './board'

export const createClearParticles = (lines: ReturnType<typeof getCompletedLines>) => {
  const rowCells = new Set<number>()
  for (const row of lines.rows) {
    for (const index of row) rowCells.add(index)
  }

  const columnCells = new Set<number>()
  for (const column of lines.columns) {
    for (const index of column) columnCells.add(index)
  }

  const allCells = new Set(rowCells)
  for (const index of columnCells) allCells.add(index)

  const particles = []
  for (const index of allCells) {
    const inRow = rowCells.has(index)
    const inColumn = columnCells.has(index)
    const count = inRow && inColumn ? 5 : 2

    for (let particle = 0; particle < count; particle++) {
      const along = (particle % 2 === 0 ? 1 : -1) * (0.45 + Math.random() * 0.6)
      const across = (Math.random() - 0.5) * 0.8
      const horizontal = inRow && (!inColumn || particle < 3)
      particles.push({
        x: (index % BOARD_SIZE) + 0.35 + Math.random() * 0.3,
        y: Math.floor(index / BOARD_SIZE) + 0.35 + Math.random() * 0.3,
        dx: horizontal ? along : across,
        dy: horizontal ? across : along,
        size: (count === 5 ? 0.13 : 0.07) + Math.random() * 0.08,
        spin: (Math.random() - 0.5) * 320,
        isSpark: (index + particle) % 3 === 0,
      })
    }
  }
  return particles
}
