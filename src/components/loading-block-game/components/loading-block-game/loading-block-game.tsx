import { useTranslate } from '@kanjou/react'
import type { CSSProperties } from 'react'

import { BoardCell } from './components'
import { BOARD_INDICES, BOARD_SIZE } from './constants'
import { useLoadingBlockGame } from './hooks'

import styles from './loading-block-game.module.css'

interface LoadingBlockGameProps {
  isRouteReady: boolean
  onPointerDownChange: (isPointerDown: boolean) => void
}

export const LoadingBlockGame = (props: LoadingBlockGameProps) => {
  const { refs, state, functions } = useLoadingBlockGame(props)
  const t = useTranslate()

  return (
    <div
      ref={refs.overlayRef}
      className={styles.root}
      onPointerDown={functions.handlePointerDown}
      onPointerMove={functions.handlePointerMove}
      onPointerUp={functions.handlePointerUp}
      onPointerCancel={functions.handlePointerCancel}
      onLostPointerCapture={functions.handlePointerCancel}
    >
      <div className={styles.content}>
        <div className={styles.game}>
          <p className={styles.title} role="status">
            {t('status.loading-app')}
          </p>

          <div className={styles.board} aria-hidden="true">
            <div ref={refs.gridRef} className={styles.grid}>
              {BOARD_INDICES.map((index) => (
                <BoardCell
                  key={index}
                  index={index}
                  isFilled={state.round.board.has(index)}
                  flashDelay={state.clearingCells?.get(index)}
                  reducedMotion={state.reducedMotion}
                />
              ))}
              {state.drag?.placement && (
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
              <svg className={styles['board-outline']} viewBox={`0 0 ${BOARD_SIZE} ${BOARD_SIZE}`}>
                <path d={state.boardOutline} />
              </svg>
              {state.burst && (
                <div key={state.burst.id} className={styles.particles}>
                  {state.burst.particles.map((particle, index) => (
                    <span
                      key={index}
                      className={styles.particle}
                      data-spark={particle.isSpark ? '' : undefined}
                      style={
                        {
                          '--particle-x': particle.x,
                          '--particle-y': particle.y,
                          '--particle-dx': particle.dx,
                          '--particle-dy': particle.dy,
                          '--particle-size': particle.size,
                          '--particle-spin': `${particle.spin}deg`,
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
              ref={refs.pieceRef}
              className={styles.piece}
              data-dragging={state.drag ? '' : undefined}
              data-clearing={state.clearingCells ? '' : undefined}
              style={{ ...state.figureSize, translate: state.pieceTranslation }}
            >
              <polygon points={state.silhouettePoints} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
