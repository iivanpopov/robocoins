import { cn } from '#/lib/cn'

import { getAchievementArtworkUrl } from '../../lib'

import styles from './achievement-artwork.module.css'

export interface AchievementArtworkProps {
  requiredCoins: number | null
  size?: 'sm' | 'md' | 'lg'
  isEarned?: boolean
  className?: string
}

export const AchievementArtwork = ({
  size = 'md',
  isEarned,
  className,
  requiredCoins,
}: AchievementArtworkProps) => {
  const earned = isEarned ?? true

  return (
    <span
      className={cn(styles.artwork, styles[size], className)}
      data-earned={earned}
      aria-hidden="true"
    >
      <img src={getAchievementArtworkUrl(requiredCoins)} alt="" loading="lazy" decoding="async" />
    </span>
  )
}
