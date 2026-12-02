export const OperationBatchKind = {
  Initial: 'Initial',
  Retry: 'Retry',
} as const

export type OperationBatchKind = (typeof OperationBatchKind)[keyof typeof OperationBatchKind]
