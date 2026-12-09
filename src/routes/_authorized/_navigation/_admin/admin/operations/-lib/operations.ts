import type { BalanceChangeReasonsKey, BalanceChangeTypeKey } from '#/api/types'

import type { OperationBatchKind } from '../-constants/enum'

export type StudentOperationStatus = 'pending' | 'success' | 'failure' | 'unknown'

export type HistoryCheckStatus = 'idle' | 'checking' | 'checked' | 'error'

export interface OperationBatchSnapshot {
  direction: BalanceChangeTypeKey
  reasons: BalanceChangeReasonsKey[]
}

export interface StudentOperationResult {
  studentId: number
  studentName: string
  status: StudentOperationStatus
  balance: number | null
  transactionAmount: number | null
  isSessionError: boolean
  errorMessage: string | null
  isRetryable: boolean
  historyCheck: HistoryCheckStatus
  isHistoryAcknowledged: boolean
}

export interface PendingOperation extends OperationBatchSnapshot {
  kind: OperationBatchKind
  studentIds: number[]
}

export interface LocalCorrectionDraft {
  studentName: string
  amount: number
  explanation: string
}

export interface LocalTariffDraft {
  reasonCount: number
}
