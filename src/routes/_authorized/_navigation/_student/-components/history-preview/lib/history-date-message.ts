import { DAY_DURATION_IN_MS } from '../../../-constants/constants'

export const getHistoryDateMessage = (date: string, today: number) => {
  const daysAgo = (today - Date.parse(date)) / DAY_DURATION_IN_MS

  if (daysAgo === 0) return { key: 'profile.history.today' } as const
  if (daysAgo === 1) return { key: 'profile.history.yesterday' } as const
  return { key: 'profile.history.day', values: { date: new Date(date) } } as const
}
