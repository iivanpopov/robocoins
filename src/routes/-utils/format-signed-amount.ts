import { formatCoinAmount } from '#/utils/coins'

export const formatSignedAmount = (amount: number, omitLeadingZero = false) => {
  return `${amount < 0 ? '−' : '+'}${formatCoinAmount(Math.abs(amount), omitLeadingZero)}`
}
