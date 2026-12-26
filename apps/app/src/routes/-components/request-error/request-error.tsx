import { useTranslate } from "@kanjou/react"
import { Button } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"

import { getHttpStatus, isConnectionError, isTimeoutError } from "#/routes/-lib/request-error"

import { InlineError } from "../inline-error"

import styles from "./request-error.module.css"

export interface RequestErrorProps {
  error: unknown
  fallback: string
  message?: string | null
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export const RequestError = (props: RequestErrorProps) => {
  const t = useTranslate()

  const status = getHttpStatus(props.error)
  const isSessionError = status === 401
  const isForbiddenError = status === 403
  const canRetry = !isSessionError && !isForbiddenError

  const handleRetry = canRetry ? props.onRetry : undefined
  const isRetrying = canRetry ? props.isRetrying : undefined

  let message = props.fallback
  if (isSessionError) {
    message = t("error.session")
  } else if (props.message) {
    message = props.message
  } else if (isForbiddenError) {
    message = t("error.forbidden")
  } else if (isConnectionError(props.error)) {
    message = t("error.connection")
  } else if (isTimeoutError(props.error)) {
    message = t("error.timeout")
  }

  return (
    <div className={cn(styles.root, props.className)}>
      <InlineError onRetry={handleRetry} isRetrying={isRetrying}>
        {message}
      </InlineError>
      {isSessionError && (
        <Button
          variant="link"
          nativeButton={false}
          render={<a href="/login" />}
          className={styles.action}
        >
          {t("navigation.login")}
        </Button>
      )}
    </div>
  )
}
