import { ResponseError } from '#/api/.kubb/client'
import { ValidationError } from '#/api/.kubb/standardSchema'

import { ConnectionError } from './api'

const getErrorName = (error: unknown): string | null => {
  if (error instanceof Error) return error.name
  if (typeof DOMException !== 'undefined' && error instanceof DOMException) return error.name
  return null
}

export const getHttpStatus = (error: unknown): number | null => {
  if (ResponseError.is(error)) return error.status
  if (
    error instanceof ValidationError &&
    error.direction === 'error' &&
    error.status !== undefined
  ) {
    return error.status
  }
  return null
}

export const isConnectionError = (error: unknown): error is ConnectionError => {
  return error instanceof ConnectionError
}

export const isAbortError = (error: unknown): boolean => {
  return getErrorName(error) === 'AbortError'
}

export const isTimeoutError = (error: unknown): boolean => {
  return getErrorName(error) === 'TimeoutError'
}

export const isSessionError = (error: unknown): boolean => {
  return getHttpStatus(error) === 401
}

export const isForbiddenError = (error: unknown): boolean => {
  return getHttpStatus(error) === 403
}

export const isNotFoundError = (error: unknown): boolean => {
  return getHttpStatus(error) === 404
}

export const isValidationError = (error: unknown): boolean => {
  return getHttpStatus(error) === 422
}
