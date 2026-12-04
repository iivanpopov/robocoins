import { ResponseError } from '#/api/.kubb/client'

export const isMissingStreakResponse = (error: unknown) => {
  return ResponseError.is(error) && error.status === 404
}
