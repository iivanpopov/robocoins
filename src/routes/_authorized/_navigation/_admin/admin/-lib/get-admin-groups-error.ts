import { ResponseError } from '#/api/.kubb/client'

import type { AdminGroupsError } from '../-lib'

export const getAdminGroupsError = (
  error: unknown,
  fallback: AdminGroupsError,
): AdminGroupsError => {
  if (!ResponseError.is(error)) return fallback
  if (error.status === 401) return 'error.session'
  if (error.status === 403) return 'admin.groups.error.forbidden'
  return fallback
}
