import StarFourBoldIcon from "~icons/ph/star-four-bold"

import type { RewardResponse } from "#/api/types/RewardResponse"

import { RewardSymbol } from "../reward-symbol"

import styles from "./reward-artwork.module.css"

interface RewardArtworkProps {
  reward: RewardResponse
  isCompact?: boolean
}

export const RewardArtwork = ({ reward, isCompact }: RewardArtworkProps) => {
  return (
    <div
      className={styles.artwork}
      data-type={reward.type}
      data-compact={isCompact || undefined}
      aria-hidden="true"
    >
      <div className={styles.core}>
        <RewardSymbol reward={reward} />
      </div>
      <StarFourBoldIcon className={styles.spark} />
      <span className={styles.satellite} />
    </div>
  )
}
