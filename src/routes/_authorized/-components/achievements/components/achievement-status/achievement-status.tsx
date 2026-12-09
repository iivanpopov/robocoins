import { useTranslate } from '@kanjou/react'

import { Progress } from '#/components/ui'
import { clampAchievementProgress } from '#/routes/_authorized/-lib/clamp-achievement-progress'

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
    <Progress
      className={className}
      max={100}
      value={progressPercent}
      aria-label={t('achievements.progress.label', { percent: progressPercent })}
    />
  )
}
