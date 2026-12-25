import type { RewardResponse } from "#/api/types/RewardResponse"

export const getStarPositions = (rewards: RewardResponse[], seed: number) => {
  const stars: Array<{ reward: RewardResponse; x: number; y: number }> = []
  const minimumDistance = Math.min(30, 60 / Math.sqrt(rewards.length || 1))
  let randomState = seed >>> 0

  const random = () => {
    randomState = (Math.imul(randomState, 1_664_525) + 1_013_904_223) >>> 0
    return randomState / 4_294_967_296
  }

  for (const reward of rewards.toSorted((first, second) => first.id - second.id)) {
    let position: { x: number; y: number }
    do {
      position = { x: random() * 100, y: random() * 100 }
    } while (
      stars.some((star) => {
        const deltaX = Math.abs(star.x - position.x)
        const deltaY = Math.abs(star.y - position.y)
        const distance = Math.hypot(
          Math.min(deltaX, 100 - deltaX),
          Math.min(deltaY, 100 - deltaY) * 2,
        )
        return distance < minimumDistance
      })
    )
    stars.push({ reward, ...position })
  }

  return stars
}
