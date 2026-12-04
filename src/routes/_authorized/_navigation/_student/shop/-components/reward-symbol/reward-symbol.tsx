import type { RewardResponse } from '#/api/types/RewardResponse'
import { cn } from '#/lib/cn'

import styles from './reward-symbol.module.css'

const REWARD_SYMBOLS: Record<number, string> = {
  1: 'i-ph:question-bold',
  2: 'i-ph:sticker-bold',
  3: 'i-ph:circuitry-bold',
  5: 'i-ph:cpu-bold',
  6: 'i-ph:toolbox-bold',
  7: 'i-ph:music-notes-bold',
  8: 'i-ph:drop-bold',
  9: 'i-ph:swap-bold',
  10: 'i-ph:user-circle-bold',
  11: 'i-ph:stack-bold',
  12: 'i-ph:keyboard-bold',
  13: 'i-ph:record-bold',
  14: 'i-ph:cube-bold',
}

interface RewardSymbolProps {
  reward: RewardResponse
  className?: string
}

export const RewardSymbol = ({ reward, className }: RewardSymbolProps) => {
  const symbol = REWARD_SYMBOLS[reward.id]

  return (
    <span
      className={cn(
        styles.symbol,
        symbol,
        !symbol && reward.type === 'reward' && 'i-ph:cube-bold',
        !symbol && reward.type === 'privilege' && 'i-ph:star-four-bold',
        className,
      )}
      aria-hidden="true"
    />
  )
}
