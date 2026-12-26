import type { completeGoogleOAuth } from "#/routes/-features/google-oauth"
import { rememberLogin } from "#/routes/-lib/auth-storage"
import { getHomePathByRole } from "#/routes/-lib/get-home-path"
import { getSession } from "#/routes/-lib/get-session"

import { LOGIN_PATH } from "../-constants"
import { getLoginPath } from "./get-login-path"
import { getSettingsPath } from "./get-settings-path"

type CallbackResult = Awaited<ReturnType<typeof completeGoogleOAuth>>

export const resolveCallbackDestination = async (result: CallbackResult) => {
  switch (result.status) {
    case "login": {
      const user = await getSession().catch(() => null)
      if (!user) return getLoginPath("error")
      rememberLogin()
      return getHomePathByRole(user.role)
    }
    case "linked": {
      const user = await getSession().catch(() => null)
      return getSettingsPath(user?.role)
    }
    case "cancelled": {
      if (result.flow !== "link") return LOGIN_PATH
      const user = await getSession().catch(() => null)
      return getSettingsPath(user?.role)
    }
    case "not_linked":
    case "session_expired":
      return getLoginPath(result.status)
    case "already_linked": {
      const user = await getSession().catch(() => null)
      return getSettingsPath(user?.role, result.status)
    }
    default: {
      if (result.flow !== "link") return getLoginPath("error")
      const user = await getSession().catch(() => null)
      return getSettingsPath(user?.role, "error")
    }
  }
}
