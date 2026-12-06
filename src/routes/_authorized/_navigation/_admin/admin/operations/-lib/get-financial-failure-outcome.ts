import { isSessionError } from '#/routes/-lib'
import {
  isRetryableFinancialError,
  isUnknownResultError,
} from '#/routes/_authorized/_navigation/_admin/admin/-lib'

import { getOperationError } from './get-operation-error'

export const getFinancialFailureOutcome = (error: unknown) => {
  const isUnknown = isUnknownResultError(error)

  return {
    isUnknown,
    isRetryable: isRetryableFinancialError(error),
    isSessionError: isSessionError(error),
    errorMessage: getOperationError(error, 'admin.operations.result.error'),
  }
}
