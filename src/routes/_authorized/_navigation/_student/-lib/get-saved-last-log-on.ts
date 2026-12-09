import { readExpiringStorage } from '#/lib/storage'
import { LAST_LOG_ON_STORAGE_KEY } from '#/routes/-constants/constants'

export const getSavedLastLogOn = (): number | null => {
  const saved = readExpiringStorage(LAST_LOG_ON_STORAGE_KEY)
  if (typeof saved === 'number' && Number.isFinite(saved) && saved > 0) {
    return saved
  }
  return null
}
