export const BalanceMutationKind = {
  Change: 'Change',
  Cancel: 'Cancel',
} as const

export type BalanceMutationKind = (typeof BalanceMutationKind)[keyof typeof BalanceMutationKind]
