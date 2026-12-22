import type { BalanceTransactionResponse } from "#/api/types"

import { CANCEL_WINDOW_IN_MS } from "../constants"

export const isTransactionCancellable = (
  transaction: BalanceTransactionResponse,
  isEnabled: boolean,
) => {
  return (
    isEnabled &&
    !transaction.cancelled_at &&
    Date.now() - new Date(transaction.created_at).getTime() <= CANCEL_WINDOW_IN_MS
  )
}
