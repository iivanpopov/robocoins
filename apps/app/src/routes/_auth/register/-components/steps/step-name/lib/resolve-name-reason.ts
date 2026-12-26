import { BlockedReason, getBlockedReason } from "./profanity-filter"

export const resolveNameReason = (first: string, last: string) => {
  const firstReason = getBlockedReason(first)
  const lastReason = getBlockedReason(last)
  const forwardReason = getBlockedReason(`${first} ${last}`)
  const reverseReason = getBlockedReason(`${last} ${first}`)

  const reasons = new Set([firstReason, lastReason, forwardReason, reverseReason])
  let reason: BlockedReason | null = null
  if (reasons.has(BlockedReason.Profanity)) reason = BlockedReason.Profanity
  else if (reasons.has(BlockedReason.Meme)) reason = BlockedReason.Meme

  if (!reason) {
    return null
  }

  return {
    reason,
    isPairBlocked: firstReason === null && lastReason === null,
    isFirstBlocked: firstReason !== null,
    isLastBlocked: lastReason !== null,
  }
}
