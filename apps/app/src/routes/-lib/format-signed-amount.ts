export const formatSignedAmount = (amount: number) => `${amount < 0 ? "−" : "+"}${Math.abs(amount)}`
