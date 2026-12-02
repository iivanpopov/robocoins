import { useTranslate } from '@kanjou/react'

import type { CoinAchievementProgressItem } from '#/api/types'
import { clampAchievementProgress } from '#/routes/_authorized/-utils'
import { cn } from '#/utils/cn'

import { AchievementArtwork } from '../achievement-artwork'
import { AchievementStatus } from '../achievement-status'

import styles from './achievement-showcase-item.module.css'

export interface AchievementShowcaseItemProps {
  achievement: CoinAchievementProgressItem
  earnedCoins?: number
  className?: string
}

export const AchievementShowcaseItem = (props: AchievementShowcaseItemProps) => {
  const t = useTranslate()

  const roundedPercent = Math.round(clampAchievementProgress(props.achievement.progress_percent))
  const progressText =
    props.achievement.required_coins !== null && props.earnedCoins !== undefined
      ? `${Math.floor(Math.max(0, Math.min(props.earnedCoins, props.achievement.required_coins)))} / ${props.achievement.required_coins}`
      : `${roundedPercent}%`

  return (
    <figure
      className={cn(styles.root, props.className)}
      data-earned={props.achievement.earned || undefined}
    >
      <span className={styles.media}>
        <AchievementArtwork
          requiredCoins={props.achievement.required_coins}
          earned={props.achievement.earned}
          size="md"
        />
      </span>
      <figcaption className={styles.body}>
        <div className={styles.header}>
          <h3 className={styles.name}>{props.achievement.name}</h3>
          {props.achievement.earned && (
            <span className={styles.earned}>
              <span aria-hidden="true" className="i-ph:check-circle-bold" />
              {t('achievements.earned')}
            </span>
          )}
        </div>
        <div className={styles.meta}>
          <p className={styles.description}>{props.achievement.description}</p>
          {!props.achievement.earned && <span className={styles.progress}>{progressText}</span>}
        </div>
        {!props.achievement.earned && (
          <AchievementStatus progressPercent={props.achievement.progress_percent} />
        )}
      </figcaption>
    </figure>
  )
}
