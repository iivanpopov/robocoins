import { ResponseError } from '#/api/.kubb/client'

export const getResponseErrorStatus = (error: unknown) => {
  if (!ResponseError.is(error)) return null
  return error.status
}
