import {
  getApiErrorKind,
  isRetryableFinancialError,
  isUnknownResultError,
} from '#/routes/_authorized/_navigation/_admin/admin/-lib'

import { getOperationError } from './get-operation-error'

export const getFinancialFailureOutcome = (error: unknown) => {
  const isUnknown = isUnknownResultError(error)

  return {
    isUnknown,
    isRetryable: isRetryableFinancialError(error),
    errorKind: getApiErrorKind(error),
    errorMessage: getOperationError(error, 'admin.operations.result.error'),
  }
}
