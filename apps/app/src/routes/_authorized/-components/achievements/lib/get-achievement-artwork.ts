import type { AchievementArtworkId, AchievementArtworkTier } from "../constants"
import { ACHIEVEMENT_ARTWORK_TIERS, ACHIEVEMENT_ARTWORK_URLS } from "../constants"

export const getAchievementArtworkTier = (requiredCoins: number | null): AchievementArtworkTier => {
  let tier: AchievementArtworkTier = ACHIEVEMENT_ARTWORK_TIERS[0]

  if (requiredCoins === null) return tier

  for (const candidate of ACHIEVEMENT_ARTWORK_TIERS) {
    if (candidate.minimumCoins === null) continue
    if (requiredCoins >= candidate.minimumCoins) tier = candidate
  }

  return tier
}

export const getAchievementArtworkIcon = (requiredCoins: number | null): AchievementArtworkId =>
  getAchievementArtworkTier(requiredCoins).icon

export const getAchievementArtworkUrl = (requiredCoins: number | null) =>
  ACHIEVEMENT_ARTWORK_URLS[getAchievementArtworkIcon(requiredCoins)]
