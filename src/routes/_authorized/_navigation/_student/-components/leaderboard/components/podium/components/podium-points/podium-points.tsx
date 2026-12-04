import { useTranslate } from '@kanjou/react'

import { cn } from '#/lib/cn'

import styles from './podium-points.module.css'

interface PodiumPointsProps {
  balance: number
}

export const PodiumPoints = ({ balance }: PodiumPointsProps) => {
  const t = useTranslate()

  return (
    <strong
      className={styles.points}
      aria-label={t('leaderboard.points.label', { count: balance })}
    >
      {t('coins.amount', { count: balance })}
      <span aria-hidden="true" className={cn('i-ph:coin-bold', styles.coin)} />
    </strong>
  )
}
