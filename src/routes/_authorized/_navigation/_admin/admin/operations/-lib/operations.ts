import type { BalanceChangeReasonsKey, BalanceChangeTypeKey } from '#/api/types'
import type { ApiErrorKind } from '#/routes/_authorized/_navigation/_admin/admin/-lib'

import type { OperationBatchKind } from '../-constants'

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
  errorKind: ApiErrorKind | null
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
