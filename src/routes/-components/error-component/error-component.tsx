import { Link, type ErrorComponentProps } from '@tanstack/react-router'

import { ResponseError } from '#/api/.kubb/client'
import { ValidationError } from '#/api/.kubb/standardSchema'
import { Button } from '#/components/ui/button'
import { ConnectionError, getRequestId } from '#/routes/-lib/api'

import { ErrorPage } from '../error-page'
import {
  CLIENT_ERROR_CONTENT,
  CONNECTION_ERROR_CONTENT,
  DEFAULT_ERROR_CONTENT,
  type ErrorContent,
  SERVER_ERROR_CONTENT,
  STATUS_ERROR_CONTENT,
} from './constants'

const getErrorContent = (error: unknown): ErrorContent => {
  if (error instanceof ConnectionError) return CONNECTION_ERROR_CONTENT

  const status =
    ResponseError.is(error) || error instanceof ValidationError ? error.status : undefined

  if (!status) return DEFAULT_ERROR_CONTENT
  const statusContent = STATUS_ERROR_CONTENT[status]
  if (statusContent) return statusContent
  if (status >= 500) return SERVER_ERROR_CONTENT
  if (status >= 400) return CLIENT_ERROR_CONTENT

  return DEFAULT_ERROR_CONTENT
}

export const ErrorComponent = ({ error }: ErrorComponentProps) => {
  const content = getErrorContent(error)
  const requestId = getRequestId(error)

  const handleRetry = () => window.location.reload()

  return (
    <ErrorPage.Root>
      <ErrorPage.Title>{content.title}</ErrorPage.Title>
      <ErrorPage.Description>{content.description}</ErrorPage.Description>
      {content.action === 'login' && (
        <Button nativeButton={false} render={<Link to="/login" />}>
          Увійти
        </Button>
      )}
      {content.action === 'home' && (
        <Button nativeButton={false} render={<Link to="/" />}>
          На головну
        </Button>
      )}
      {content.action === 'retry' && (
        <Button type="button" onClick={handleRetry}>
          Спробувати ще раз
        </Button>
      )}
      {!!requestId && <ErrorPage.RequestId value={requestId} />}
    </ErrorPage.Root>
  )
}
