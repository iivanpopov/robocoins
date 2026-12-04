import type { BalanceTransactionResponse } from '#/api/types'

export const getSignedAmount = (transaction: BalanceTransactionResponse) => {
  if (transaction.operation === 'deposit') return transaction.amount
  return -transaction.amount
}
