import type { RewardResponse } from '#/api/types/RewardResponse'
import { cn } from '#/lib/cn'

import { RewardSymbol } from '../reward-symbol'

import styles from './reward-artwork.module.css'

export const RewardArtwork = ({
  reward,
  isCompact,
}: {
  reward: RewardResponse
  isCompact?: boolean
}) => {
  return (
    <div
      className={cn(
        styles.artwork,
        reward.type === 'privilege' && styles.privilege,
        isCompact && styles.compact,
      )}
      aria-hidden="true"
    >
      <div className={styles.core}>
        <RewardSymbol reward={reward} />
      </div>
      <span className={cn('i-ph:star-four-bold', styles.spark)} />
      <span className={styles.satellite} />
    </div>
  )
}
