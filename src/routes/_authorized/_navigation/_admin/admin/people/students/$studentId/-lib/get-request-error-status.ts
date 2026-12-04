import { ResponseError } from '#/api/.kubb/client'

export const getRequestErrorStatus = (error: unknown) => {
  if (!ResponseError.is(error)) return null
  return error.status
}
