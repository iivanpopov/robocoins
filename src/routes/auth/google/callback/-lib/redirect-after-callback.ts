import { completeGoogleOAuth } from "#/routes/-features/google-oauth"

import { buildCallbackParameters } from "./build-callback-parameters"
import { resolveCallbackDestination } from "./resolve-callback-destination"
import { stripCallbackSearch } from "./strip-callback-search"

export const redirectAfterCallback = async (search: Record<string, string | undefined>) => {
  const parameters = buildCallbackParameters(search)
  stripCallbackSearch()

  const result = await completeGoogleOAuth(parameters)
  window.location.replace(await resolveCallbackDestination(result))
}
