import * as v from 'valibot'

import { readExpiringStorage } from '#/lib/local-storage'
import { LAST_LOG_ON_STORAGE_KEY } from '#/routes/-constants/constants'

const LastLogOnSchema = v.pipe(v.number(), v.finite(), v.gtValue(0))

export const getSavedLastLogOn = (): number | null => {
  return readExpiringStorage(LAST_LOG_ON_STORAGE_KEY, LastLogOnSchema)
}
