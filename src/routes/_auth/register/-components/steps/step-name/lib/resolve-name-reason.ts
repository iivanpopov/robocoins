import { BlockedReason, getBlockedReason } from '@robocoins/profanity-filter'

export const resolveNameReason = (first: string, last: string) => {
  const firstReason = getBlockedReason(first)
  const lastReason = getBlockedReason(last)
  const forwardReason = getBlockedReason(`${first} ${last}`)
  const reverseReason = getBlockedReason(`${last} ${first}`)

  const reasons = [firstReason, lastReason, forwardReason, reverseReason]
  const reason = reasons.includes(BlockedReason.Profanity)
    ? BlockedReason.Profanity
    : reasons.includes(BlockedReason.Meme)
      ? BlockedReason.Meme
      : null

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
