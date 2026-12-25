import type { CSSProperties } from "react"

import { BoardCell } from "./components/board-cell"
import { BOARD_INDICES, BOARD_SIZE } from "./constants"
import { useBlockGame } from "./hooks/use-block-game"

import styles from "./block-game.module.css"

export const BlockGame = () => {
  const { refs, state, functions } = useBlockGame()

  return (
    <div
      ref={(node) => {
        refs.overlay(node)
      }}
      className={styles.game}
      onPointerDown={functions.handlePointerDown}
      onPointerMove={functions.handlePointerMove}
      onPointerUp={functions.handlePointerUp}
      onPointerCancel={functions.handlePointerCancel}
      onLostPointerCapture={functions.handlePointerCancel}
    >
      <div className={styles.board} aria-hidden="true">
        <div
          ref={(node) => {
            refs.grid(node)
          }}
          className={styles.grid}
        >
          {BOARD_INDICES.map((index) => (
            <BoardCell
              key={index}
              index={index}
              isFilled={state.round.board.has(index)}
              flashDelay={state.clearingCells?.get(index)}
              isReducedMotion={state.reducedMotion}
            />
          ))}
          {!!state.drag?.placement && (
            <svg
              className={styles.preview}
              viewBox="0 0 2 2"
              preserveAspectRatio="none"
              style={{
                ...state.figureSize,
                left: `calc(${state.drag.column} * var(--cell-size))`,
                top: `calc(${state.drag.row} * var(--cell-size))`,
              }}
            >
              <polygon points={state.silhouettePoints} />
            </svg>
          )}
          <svg className={styles.boardOutline} viewBox={`0 0 ${BOARD_SIZE} ${BOARD_SIZE}`}>
            <path d={state.boardOutline} />
          </svg>
          {!!state.burst && (
            <div key={state.burst.id} className={styles.particles}>
              {state.burst.particles.map((particle) => (
                <span
                  key={`${particle.x}-${particle.y}-${particle.dx}-${particle.dy}-${particle.spin}`}
                  className={styles.particle}
                  data-spark={particle.isSpark || undefined}
                  style={
                    {
                      "--particle-x": particle.x,
                      "--particle-y": particle.y,
                      "--particle-dx": particle.dx,
                      "--particle-dy": particle.dy,
                      "--particle-size": particle.size,
                      "--particle-spin": `${particle.spin}deg`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={styles.tray} aria-hidden="true">
        <svg
          viewBox="0 0 2 2"
          preserveAspectRatio="none"
          ref={(node) => {
            refs.piece(node)
          }}
          className={styles.piece}
          data-dragging={!!state.drag || undefined}
          data-clearing={!!state.clearingCells || undefined}
          style={{ ...state.figureSize, translate: state.pieceTranslation }}
        >
          <polygon points={state.silhouettePoints} />
        </svg>
      </div>
    </div>
  )
}
