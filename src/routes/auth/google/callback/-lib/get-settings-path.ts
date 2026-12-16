import type { GoogleSettingsNotice } from '#/routes/-features/google-oauth'

import { GOOGLE_NOTICE_PARAM, SETTINGS_PATH } from '../-constants'

export const getSettingsPath = (notice: GoogleSettingsNotice) => {
  return `${SETTINGS_PATH}?${GOOGLE_NOTICE_PARAM}=${notice}`
}
