export const EXPLANATION_MAX_LENGTH = 500
export const EXPLANATION_MIN_LENGTH = 3
export const AMOUNT_INPUT_MAX_LENGTH = 12
export const TARIFF_INPUT_MAX_LENGTH = 10

export const OperationBatchKind = {
  Initial: "Initial",
  Retry: "Retry",
} as const

export type OperationBatchKind = (typeof OperationBatchKind)[keyof typeof OperationBatchKind]
