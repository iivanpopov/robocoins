import { useTranslate } from "@kanjou/react"
import { cn } from "@robocoins/ui/cn"

import CheckCircleBoldIcon from "~icons/solar/check-circle-bold"

import type { CoinAchievementProgressItem } from "#/api/types"
import { clampAchievementProgress } from "#/routes/_authorized/-lib/clamp-achievement-progress"

import { AchievementArtwork } from "../achievement-artwork"
import { AchievementStatus } from "../achievement-status"

import styles from "./achievement-showcase-item.module.css"

export interface AchievementShowcaseItemProps {
  achievement: CoinAchievementProgressItem
  earnedCoins?: number
  className?: string
}

export const AchievementShowcaseItem = ({
  achievement,
  earnedCoins,
  className,
}: AchievementShowcaseItemProps) => {
  const t = useTranslate()

  const roundedPercent = Math.round(clampAchievementProgress(achievement.progress_percent))
  const progressText =
    achievement.required_coins !== null && earnedCoins !== undefined
      ? `${Math.floor(Math.max(0, Math.min(earnedCoins, achievement.required_coins)))} / ${achievement.required_coins}`
      : `${roundedPercent}%`

  return (
    <figure className={cn(styles.root, className)} data-isEarned={achievement.earned || undefined}>
      <span className={styles.media}>
        <AchievementArtwork
          requiredCoins={achievement.required_coins}
          isEarned={achievement.earned}
          size="md"
        />
      </span>
      <figcaption className={styles.body}>
        <div className={styles.header}>
          <h3 className={styles.name}>{achievement.name}</h3>
          {achievement.earned && (
            <span className={styles.earned}>
              <CheckCircleBoldIcon />
              {t("achievements.earned")}
            </span>
          )}
        </div>
        <div className={styles.meta}>
          <p className={styles.description}>{achievement.description}</p>
          {!achievement.earned && <span className={styles.progress}>{progressText}</span>}
        </div>
        {!achievement.earned && (
          <AchievementStatus progressPercent={achievement.progress_percent} />
        )}
      </figcaption>
    </figure>
  )
}
