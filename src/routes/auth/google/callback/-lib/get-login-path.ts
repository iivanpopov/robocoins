import type { GoogleLoginNotice } from '#/routes/-features/google-oauth'

import { GOOGLE_NOTICE_PARAM, LOGIN_PATH } from '../-constants'

export const getLoginPath = (notice: GoogleLoginNotice) => {
  return `${LOGIN_PATH}?${GOOGLE_NOTICE_PARAM}=${notice}`
}
