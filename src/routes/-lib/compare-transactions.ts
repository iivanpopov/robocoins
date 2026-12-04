import type { BalanceTransactionResponse } from '#/api/types'

export const compareTransactionsByNewest = (
  first: BalanceTransactionResponse,
  second: BalanceTransactionResponse,
) => {
  return Date.parse(second.created_at) - Date.parse(first.created_at)
}
