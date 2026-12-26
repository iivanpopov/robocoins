import { cn } from "@robocoins/ui/cn"

import { getAchievementArtworkUrl } from "../../lib/get-achievement-artwork"

import styles from "./achievement-artwork.module.css"

export interface AchievementArtworkProps {
  requiredCoins: number | null
  size?: "sm" | "md" | "lg"
  isEarned?: boolean
  className?: string
}

export const AchievementArtwork = ({
  size = "md",
  isEarned,
  className,
  requiredCoins,
}: AchievementArtworkProps) => {
  const earned = isEarned ?? true

  return (
    <span
      className={cn(styles.artwork, className)}
      data-size={size}
      data-earned={earned}
      aria-hidden="true"
    >
      <img src={getAchievementArtworkUrl(requiredCoins)} alt="" loading="lazy" decoding="async" />
    </span>
  )
}
