const coinFormatter = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  maximumFractionDigits: 2,
  signDisplay: 'negative',
})

export const formatCoinAmount = (amount: number) => coinFormatter.format(amount)
