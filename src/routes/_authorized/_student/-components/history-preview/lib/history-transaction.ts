export interface HistoryTransaction {
  id: number
  isDeposit: boolean
  isNew: boolean
  signedAmount: number
  reason: string[] | null
}
