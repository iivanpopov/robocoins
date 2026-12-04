import { useTranslate } from '@kanjou/react'

import { Button } from '#/components/ui'
import { InlineError } from '#/routes/-components'

import type { ApiErrorKind } from '../../-lib'

import styles from './api-error-notice.module.css'

export interface ApiErrorNoticeProps {
  kind: ApiErrorKind
  fallback: string
  onLogin: () => void
  onRetry?: () => void
  isRetrying?: boolean
}

export const ApiErrorNotice = ({
  kind,
  fallback,
  onRetry,
  isRetrying,
  onLogin,
}: ApiErrorNoticeProps) => {
  const t = useTranslate()

  const isSessionError = kind === 'session'
  const isOtherError = kind === 'other'

  let message = fallback
  if (isSessionError) message = t('error.session')
  if (kind === 'forbidden') message = t('error.forbidden')

  return (
    <div className={styles.notice}>
      <InlineError {...(isOtherError && { onRetry: onRetry, isRetrying: isRetrying })}>
        {message}
      </InlineError>
      {isSessionError && (
        <Button type="button" variant="ghost" onClick={onLogin}>
          {t('navigation.login')}
        </Button>
      )}
    </div>
  )
}
