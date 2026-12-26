import { BOARD_INDICES, BOARD_SIZE } from "../constants"

export const getBoardOutline = (board: ReadonlySet<number>) => {
  const segments = []
  for (const index of BOARD_INDICES) {
    const column = index % BOARD_SIZE
    const row = Math.floor(index / BOARD_SIZE)
    const isFilled = board.has(index)

    if (column < BOARD_SIZE - 1 && isFilled !== board.has(index + 1)) {
      segments.push(`M ${column + 1} ${row} v 1`)
    }
    if (row < BOARD_SIZE - 1 && isFilled !== board.has(index + BOARD_SIZE)) {
      segments.push(`M ${column} ${row + 1} h 1`)
    }
  }
  return segments.join(" ")
}

type Cell = readonly [column: number, row: number]
export type Piece = readonly Cell[]

const CORNER_OUTLINES = [
  "1,0 2,0 2,2 0,2 0,1 1,1",
  "0,0 1,0 1,1 2,1 2,2 0,2",
  "0,0 2,0 2,2 1,2 1,1 0,1",
  "0,0 2,0 2,1 1,1 1,2 0,2",
]

export const getPieceSilhouette = (piece: Piece) => {
  const columns = Math.max(...piece.map(([column]) => column)) + 1
  const rows = Math.max(...piece.map(([, row]) => row)) + 1
  let points = "0,0 2,0 2,2 0,2"
  if (columns === 2 && rows === 2 && piece.length === 3) {
    const missingCorner = CORNER_OUTLINES.findIndex(
      (_, index) => !piece.some(([column, row]) => row * 2 + column === index),
    )
    points = CORNER_OUTLINES[missingCorner] ?? points
  }
  return { columns, rows, points }
}

const DOMINOES = [
  [
    [0, 0],
    [1, 0],
  ],
  [
    [0, 0],
    [0, 1],
  ],
] as const satisfies readonly Piece[]

const PIECES = [
  DOMINOES,
  [
    [
      [0, 0],
      [1, 0],
      [2, 0],
    ],
    [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
  ],
  [
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [1, 0],
      [0, 1],
      [1, 1],
    ],
  ],
  [
    [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ],
  ],
] as const satisfies ReadonlyArray<readonly Piece[]>

const STARTING_BOARDS = [
  [6, 7, 8, 9, 14, 22, 23, 31],
  [2, 11, 18, 19, 26, 28, 29, 32, 33, 34, 35],
  [3, 8, 16, 17, 18, 19, 20, 21, 27, 32],
] as const

const pick = <Value>(values: readonly Value[]) => values[Math.floor(Math.random() * values.length)]

export const createRound = () => {
  const startingBoard = pick(STARTING_BOARDS) ?? STARTING_BOARDS[0]
  const transpose = Math.random() < 0.5
  const board = new Set(
    startingBoard.map((index) => {
      if (!transpose) return index
      return (index % BOARD_SIZE) * BOARD_SIZE + Math.floor(index / BOARD_SIZE)
    }),
  )
  const piece: Piece = transpose ? DOMINOES[1] : DOMINOES[0]
  return { board, piece }
}

export const getPlacement = (
  board: ReadonlySet<number>,
  piece: Piece,
  column: number,
  row: number,
) => {
  const placement = []
  for (const [offsetColumn, offsetRow] of piece) {
    const targetColumn = column + offsetColumn
    const targetRow = row + offsetRow
    if (
      targetColumn < 0 ||
      targetColumn >= BOARD_SIZE ||
      targetRow < 0 ||
      targetRow >= BOARD_SIZE
    ) {
      return
    }

    const index = targetRow * BOARD_SIZE + targetColumn
    if (board.has(index)) return
    placement.push(index)
  }
  return placement
}

export const getNextPiece = (board: ReadonlySet<number>): Piece => {
  const choices = PIECES.map((orientations: readonly Piece[]) =>
    orientations.filter((piece) =>
      BOARD_INDICES.some((index) =>
        getPlacement(board, piece, index % BOARD_SIZE, Math.floor(index / BOARD_SIZE)),
      ),
    ),
  ).filter((orientations) => !!orientations.length)

  const choiceGroup = pick(choices)
  const nextPiece = choiceGroup ? pick(choiceGroup) : undefined
  return nextPiece ?? [[0, 0]]
}

export const getCompletedLines = (board: ReadonlySet<number>) => {
  const rows: number[][] = []
  const columns: number[][] = []
  for (let line = 0; line < BOARD_SIZE; line++) {
    const rowStart = line * BOARD_SIZE
    let isRowFull = true
    let isColumnFull = true
    for (let offset = 0; offset < BOARD_SIZE; offset++) {
      if (!board.has(rowStart + offset)) isRowFull = false
      if (!board.has(offset * BOARD_SIZE + line)) isColumnFull = false
      if (!isRowFull && !isColumnFull) break
    }
    if (isRowFull) {
      rows.push(Array.from({ length: BOARD_SIZE }, (_, offset) => rowStart + offset))
    }
    if (isColumnFull) {
      columns.push(Array.from({ length: BOARD_SIZE }, (_, offset) => offset * BOARD_SIZE + line))
    }
  }
  return { rows, columns }
}
