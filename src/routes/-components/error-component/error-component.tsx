import type { ErrorComponentProps } from "@tanstack/react-router"

import { Button } from "#/components/ui/button"
import { getRequestId } from "#/routes/-lib/api"
import { getHttpStatus, isConnectionError, isTimeoutError } from "#/routes/-lib/request-error"

import type { ErrorContent } from "./constants"
import { ErrorPage } from "../error-page"
import {
  CLIENT_ERROR_CONTENT,
  CONNECTION_ERROR_CONTENT,
  DEFAULT_ERROR_CONTENT,
  SERVER_ERROR_CONTENT,
  STATUS_ERROR_CONTENT,
  TIMEOUT_ERROR_CONTENT,
} from "./constants"

const getErrorContent = (error: unknown): ErrorContent => {
  if (isConnectionError(error)) return CONNECTION_ERROR_CONTENT
  if (isTimeoutError(error)) return TIMEOUT_ERROR_CONTENT

  const status = getHttpStatus(error)

  if (status === null) return DEFAULT_ERROR_CONTENT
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
      {content.action === "login" && (
        <Button nativeButton={false} render={<a href="/login" />}>
          Увійти
        </Button>
      )}
      {content.action === "home" && (
        <Button nativeButton={false} render={<a href="/" />}>
          На головну
        </Button>
      )}
      {content.action === "retry" && (
        <Button type="button" onClick={handleRetry}>
          Спробувати ще раз
        </Button>
      )}
      {!!requestId && <ErrorPage.RequestId value={requestId} />}
    </ErrorPage.Root>
  )
}
