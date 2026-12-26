import type { PointerEvent } from "react"
import { usePrefersReducedMotion } from "@robocoins/ui/use-reduced-motion"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { BOARD_SIZE } from "../constants"
import {
  createRound,
  getBoardOutline,
  getCompletedLines,
  getNextPiece,
  getPieceSilhouette,
  getPlacement,
} from "../lib/board"
import { createClearParticles } from "../lib/create-clear-particles"

const DRAG_DISTANCE = 4
const LIFT_IN_CELLS = 0.65
const LINE_HIGHLIGHT_MS = 70
const PARTICLE_CLEANUP_MS = 310

interface ActivePointer {
  pointerId: number
  startX: number
  startY: number
  grabCellX: number
  grabCellY: number
  isHoldingPiece: boolean
  hasMoved: boolean
}

export const useBlockGame = () => {
  const [round, setRound] = useState(createRound)
  const [clearingCells, setClearingCells] = useState<ReadonlyMap<number, number>>()
  const [burst, setBurst] = useState<{
    id: number
    particles: ReturnType<typeof createClearParticles>
  }>()
  const [drag, setDrag] = useState<ReturnType<typeof getDragPosition>>()
  const overlayRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const pieceRef = useRef<SVGSVGElement>(null)
  const pointerRef = useRef<ActivePointer>(undefined)
  const clearTimerRef = useRef<number>(undefined)
  const particleTimerRef = useRef<number>(undefined)
  const burstIdRef = useRef(0)
  const reducedMotion = usePrefersReducedMotion()

  const boardOutline = useMemo(() => getBoardOutline(round.board), [round.board])
  const silhouette = useMemo(() => getPieceSilhouette(round.piece), [round.piece])
  const figureSize = useMemo(
    () => ({
      width: `calc(${silhouette.columns} * var(--cell-size))`,
      height: `calc(${silhouette.rows} * var(--cell-size))`,
    }),
    [silhouette.columns, silhouette.rows],
  )
  const pieceTranslation = drag && `${drag.x}px ${drag.y}px`

  const resetPointer = () => {
    pointerRef.current = undefined
    setDrag(undefined)
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return
    if (pointerRef.current || !(event.target instanceof Node)) return

    const grid = gridRef.current
    const piece = pieceRef.current
    const isHoldingPiece = !!piece?.contains(event.target) && !clearingCells
    if (!isHoldingPiece && !grid?.contains(event.target)) return

    const gridRect = grid?.getBoundingClientRect()
    if (!gridRect?.width) return

    const pieceRect = piece?.getBoundingClientRect()
    const cellSize = gridRect.width / BOARD_SIZE
    pointerRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      grabCellX: pieceRect ? (event.clientX - pieceRect.left) / cellSize : 0,
      grabCellY: pieceRect ? (event.clientY - pieceRect.top) / cellSize : 0,
      isHoldingPiece,
      hasMoved: false,
    }
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const getDragPosition = (event: PointerEvent<HTMLDivElement>, pointer: ActivePointer) => {
    const gridRect = gridRef.current?.getBoundingClientRect()
    if (!gridRect?.width) return

    const cellSize = gridRect.width / BOARD_SIZE
    const x = event.clientX - pointer.grabCellX * cellSize
    const y = event.clientY - (pointer.grabCellY + LIFT_IN_CELLS) * cellSize
    const column = Math.round((x - gridRect.left) / cellSize)
    const row = Math.round((y - gridRect.top) / cellSize)

    return { x, y, column, row, placement: getPlacement(round.board, round.piece, column, row) }
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current
    if (!pointer || pointer.pointerId !== event.pointerId || !pointer.isHoldingPiece) return

    if (!pointer.hasMoved) {
      const distance = Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY)
      if (distance < DRAG_DISTANCE) return
      pointer.hasMoved = true
    }

    setDrag(getDragPosition(event, pointer))
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current
    if (!pointer || pointer.pointerId !== event.pointerId) return

    const placement = pointer.hasMoved ? getDragPosition(event, pointer)?.placement : undefined
    resetPointer()

    if (!placement) return

    const placedBoard = new Set(round.board)
    for (const index of placement) placedBoard.add(index)

    const lines = getCompletedLines(placedBoard)
    const completed = new Set<number>()
    for (const row of lines.rows) {
      for (const index of row) completed.add(index)
    }
    for (const column of lines.columns) {
      for (const index of column) completed.add(index)
    }

    const remainingBoard = new Set<number>()
    for (const index of placedBoard) {
      if (!completed.has(index)) remainingBoard.add(index)
    }
    const nextRound = { board: remainingBoard, piece: getNextPiece(remainingBoard) }

    if (!completed.size) {
      setRound(nextRound)
      return
    }

    setRound({ board: placedBoard, piece: round.piece })
    const flashDelays = new Map<number, number>()
    for (const index of completed) {
      if (reducedMotion.isReduced) {
        flashDelays.set(index, 0)
        continue
      }

      const column = index % BOARD_SIZE
      const row = Math.floor(index / BOARD_SIZE)
      let minDistance = Infinity
      for (const cell of placement) {
        const distance =
          Math.abs(column - (cell % BOARD_SIZE)) + Math.abs(row - Math.floor(cell / BOARD_SIZE))
        if (distance < minDistance) minDistance = distance
      }
      flashDelays.set(index, Math.min(minDistance * 5, 30))
    }
    setClearingCells(flashDelays)
    clearTimerRef.current = window.setTimeout(() => {
      setRound(nextRound)
      setClearingCells(undefined)
      if (!reducedMotion.isReduced) {
        window.clearTimeout(particleTimerRef.current)
        burstIdRef.current++
        setBurst({ id: burstIdRef.current, particles: createClearParticles(lines) })
        particleTimerRef.current = window.setTimeout(() => setBurst(undefined), PARTICLE_CLEANUP_MS)
      }
    }, LINE_HIGHLIGHT_MS)
  }

  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerRef.current?.pointerId !== event.pointerId) return
    resetPointer()
  }

  useEffect(() => {
    const handleVisibilityChange = () => {
      const pointer = pointerRef.current
      if (!document.hidden || !pointer) return
      resetPointer()

      const overlay = overlayRef.current
      if (overlay?.hasPointerCapture(pointer.pointerId)) {
        overlay.releasePointerCapture(pointer.pointerId)
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [])

  useEffect(
    () => () => {
      window.clearTimeout(clearTimerRef.current)
      window.clearTimeout(particleTimerRef.current)
    },
    [],
  )

  const setOverlay = useCallback((node: HTMLDivElement | null) => {
    overlayRef.current = node
  }, [])

  const setGrid = useCallback((node: HTMLDivElement | null) => {
    gridRef.current = node
  }, [])

  const setPiece = useCallback((node: SVGSVGElement | null) => {
    pieceRef.current = node
  }, [])

  return {
    refs: { overlay: setOverlay, grid: setGrid, piece: setPiece },
    state: {
      round,
      drag,
      clearingCells,
      burst: reducedMotion.isReduced ? undefined : burst,
      boardOutline,
      silhouettePoints: silhouette.points,
      figureSize,
      pieceTranslation,
      reducedMotion: reducedMotion.isReduced,
    },
    functions: { handlePointerDown, handlePointerMove, handlePointerUp, handlePointerCancel },
  }
}
