import { readExpiringStorage, removeStorageItem, writeExpiringStorage } from '#/lib/local-storage'
import {
  DID_REGISTER_STORAGE_KEY,
  GOAL_PROGRESS_STORAGE_KEY,
  LAST_LOG_ON_STORAGE_KEY,
  REGISTER_DRAFT_STORAGE_KEY,
  STORAGE_YEAR_TTL_IN_MS,
} from '#/routes/-constants'

export const rememberLogin = () => {
  removeStorageItem(REGISTER_DRAFT_STORAGE_KEY)
  writeExpiringStorage(DID_REGISTER_STORAGE_KEY, true, STORAGE_YEAR_TTL_IN_MS)
}

export const hasRememberedLogin = () => {
  return readExpiringStorage(DID_REGISTER_STORAGE_KEY) === true
}

export const clearStudentStorage = () => {
  removeStorageItem(LAST_LOG_ON_STORAGE_KEY)
  removeStorageItem(GOAL_PROGRESS_STORAGE_KEY)
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(`${GOAL_PROGRESS_STORAGE_KEY}-`)) removeStorageItem(key)
    }
  } catch {
    return
  }
}
