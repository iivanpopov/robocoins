import { useTranslate } from '@kanjou/react'
import { useEffect, useState } from 'react'

import { Loader } from '#/components/ui/loader'

import { BlockGame } from '../block-game'
import { PENDING_GAME_DELAY_MS } from './constants'

import styles from './pending-component.module.css'

export const PendingComponent = () => {
  const t = useTranslate()

  const [isGameVisible, setIsGameVisible] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsGameVisible(true)
    }, PENDING_GAME_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [])

  if (isGameVisible) {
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
