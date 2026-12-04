const PERSONAL_RANKS = [
  { min: 0, key: 'leaderboard.own.rank.novice' },
  { min: 5, key: 'leaderboard.own.rank.explorer' },
  { min: 15, key: 'leaderboard.own.rank.inventor' },
  { min: 35, key: 'leaderboard.own.rank.engineer' },
  { min: 75, key: 'leaderboard.own.rank.legend' },
] as const

export const getPersonalRank = (balance: number) => {
  let currentIndex = 0

  for (let i = 0; i < PERSONAL_RANKS.length; i += 1) {
    const rank = PERSONAL_RANKS[i]
    if (rank && balance >= rank.min) currentIndex = i
  }

  const current = PERSONAL_RANKS[currentIndex] ?? PERSONAL_RANKS[0]
  const next = PERSONAL_RANKS[currentIndex + 1] ?? null
  const remaining = next ? Math.max(0, Math.round((next.min - balance) * 10) / 10) : 0
  const span = next ? next.min - current.min : 0
  const progressPercent =
    next && span > 0
      ? Math.min(100, Math.max(0, Math.round(((balance - current.min) / span) * 100)))
      : 100

  return {
    currentKey: current.key,
    nextKey: next?.key ?? null,
    remaining,
    progressPercent,
  }
}
