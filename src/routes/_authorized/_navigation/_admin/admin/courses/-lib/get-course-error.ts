import { ResponseError } from '#/api/.kubb/client'

import type { CourseError } from '../-lib'

export const getCourseError = (error: unknown, fallback: CourseError): CourseError => {
  if (!ResponseError.is(error)) return fallback
  if (error.status === 401) return 'error.session'
  if (error.status === 403) return 'error.forbidden'
  return fallback
}
