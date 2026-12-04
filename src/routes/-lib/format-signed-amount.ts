import { formatCoinAmount } from '#/lib/coins'

export const formatSignedAmount = (amount: number) => {
  return `${amount < 0 ? '−' : '+'}${formatCoinAmount(Math.abs(amount))}`
}
