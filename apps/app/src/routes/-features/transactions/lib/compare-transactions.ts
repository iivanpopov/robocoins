import type { BalanceTransactionResponse } from "#/api/types"

export const compareTransactionsByNewest = (
  first: BalanceTransactionResponse,
  second: BalanceTransactionResponse,
) => Date.parse(second.created_at) - Date.parse(first.created_at)
