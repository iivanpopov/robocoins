export const formatSignedAmount = (amount: number) => {
  return `${amount < 0 ? '−' : '+'}${Math.abs(amount)}`
}
