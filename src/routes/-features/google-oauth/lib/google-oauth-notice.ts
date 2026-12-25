import * as v from "valibot"

import type { GoogleLoginNotice, GoogleSettingsNotice } from "../schemas"
import { GoogleLoginNoticeSchema, GoogleSettingsNoticeSchema } from "../schemas"

export const validateGoogleLoginSearch = (
  search: Record<string, unknown>,
): {
  google?: GoogleLoginNotice
} => {
  if (v.is(GoogleLoginNoticeSchema, search.google)) return { google: search.google }
  return {}
}

export const validateGoogleSettingsSearch = (
  search: Record<string, unknown>,
): {
  google?: GoogleSettingsNotice
} => {
  if (v.is(GoogleSettingsNoticeSchema, search.google)) return { google: search.google }
  return {}
}
