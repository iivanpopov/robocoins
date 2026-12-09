import * as v from 'valibot'

import { StreakDaysSchema } from '../-schemas/schemas'

export type StreakActionResult = 'started' | 'ended' | 'updated'

export const parseStreakDays = (value: string) => {
  const result = v.safeParse(StreakDaysSchema, value)
  return result.success ? result.output : null
}
