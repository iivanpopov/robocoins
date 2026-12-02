import { formatCoinAmount } from '#/utils/coins'

export const formatSignedAmount = (amount: number) => {
  return `${amount < 0 ? '−' : '+'}${formatCoinAmount(Math.abs(amount))}`
}
