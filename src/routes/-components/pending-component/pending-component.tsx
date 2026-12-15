import { useTranslate } from '@kanjou/react'
import { useEffect, useEffectEvent } from 'react'

import { Loader } from '#/components/ui/loader'
import { useDisclosure } from '#/hooks/use-disclosure'

import { BlockGame } from './components/block-game'
import { PENDING_GAME_DELAY_MS } from './constants'

import styles from './pending-component.module.css'

export const PendingComponent = () => {
  const t = useTranslate()

  const game = useDisclosure()

  const handleOpenGame = useEffectEvent(game.open)

  useEffect(() => {
    const timer = window.setTimeout(handleOpenGame, PENDING_GAME_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [])

  if (game.isOpen) {
    return (
      <div className={styles.overlay}>
        <div className={styles.content}>
          <div className={styles.body}>
            <p className={styles.title} role="status">
              {t('status.loading-app')}
            </p>
            <BlockGame />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.pending}>
      <Loader label={t('status.loading')} />
    </div>
  )
}
