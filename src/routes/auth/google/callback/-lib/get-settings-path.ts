import type { UserRoleKey } from '#/api/types'
import type { GoogleSettingsNotice } from '#/routes/-features/google-oauth'

import { getSettingsPathByRole } from '#/routes/-lib/get-settings-path'

import { GOOGLE_NOTICE_PARAM } from '../-constants'

export const getSettingsPath = (role?: UserRoleKey, notice?: GoogleSettingsNotice) => {
  const basePath = getSettingsPathByRole(role)
  if (!notice) return basePath
  return `${basePath}?${GOOGLE_NOTICE_PARAM}=${notice}`
}
