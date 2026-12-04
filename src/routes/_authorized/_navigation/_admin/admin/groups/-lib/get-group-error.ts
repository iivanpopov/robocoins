import { ResponseError } from '#/api/.kubb/client'

import type { GroupError } from '../-lib'

export const getGroupError = (error: unknown, fallback: GroupError): GroupError => {
  if (!ResponseError.is(error)) return fallback
  if (error.status === 401) return 'error.session'
  if (error.status === 403) return 'admin.groups.error.forbidden'
  return fallback
}

export const getGroupErrorStatus = (error: unknown) => {
  if (!ResponseError.is(error)) return null
  return error.status
}
