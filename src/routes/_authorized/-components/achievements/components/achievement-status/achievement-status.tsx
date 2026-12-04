import { useTranslate } from '@kanjou/react'

import { cn } from '#/lib/cn'
import { clampAchievementProgress } from '#/routes/_authorized/-lib'

import styles from './achievement-status.module.css'

export interface AchievementStatusProps {
  progressPercent: number
  className?: string
}

export const AchievementStatus = ({
  progressPercent: rawProgressPercent,
  className,
}: AchievementStatusProps) => {
  const t = useTranslate()
  const progressPercent = Math.round(clampAchievementProgress(rawProgressPercent))

  return (
    <span
      className={cn(styles.root, className)}
      role="progressbar"
      aria-valuenow={progressPercent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={t('achievements.progress.label', { percent: progressPercent })}
    >
      <span
        className={styles.fill}
        data-active={progressPercent > 0 || undefined}
        style={{ width: `${progressPercent}%` }}
      />
    </span>
  )
}
