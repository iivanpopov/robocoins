export const REASONS_STORAGE_KEY = 'custom-reward-reasons'
export const REASONS_STORAGE_VERSION = 1

export const REASON_MIN_AMOUNT = 0.1
export const REASON_MAX_AMOUNT = 2
export const BALANCE_CHANGE_MAX_REWARD_TOTAL = 3
export const REASON_TITLE_MAX_LENGTH = 200

export const AwardDirection = {
  Reward: 'Reward',
  Punish: 'Punish',
} as const

export type AwardDirection = (typeof AwardDirection)[keyof typeof AwardDirection]

export const STANDARD_REASON_AMOUNTS: Record<string, number> = {
  theory: 1,
  practice_completed: 1,
  additional_task_completed: 1,
  discipline_breakdown: -1,
  middle_level_violation: -2,
  serious_violation: -3,
}
