export const AwardDirection = {
  Reward: 'Reward',
  Punish: 'Punish',
} as const

export type AwardDirection = (typeof AwardDirection)[keyof typeof AwardDirection]

export const StudentSortOrder = {
  NameAsc: 'NameAsc',
  NameDesc: 'NameDesc',
  BalanceDesc: 'BalanceDesc',
  BalanceAsc: 'BalanceAsc',
} as const

export type StudentSortOrder = (typeof StudentSortOrder)[keyof typeof StudentSortOrder]
