import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { cn } from '#/utils/cn'

import styles from './student-request-error.module.css'

export interface StudentRequestErrorProps {
  status: number | null
  message: string
  forbiddenMessage?: string
  notFoundMessage?: string
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export const StudentRequestError = ({
  status,
  message,
  forbiddenMessage,
  notFoundMessage,
  onRetry,
  isRetrying,
  className,
}: StudentRequestErrorProps) => {
  const t = useTranslate()

  return (
    <div className={cn(styles.wrapper, className)}>
      <InlineError onRetry={onRetry} isRetrying={isRetrying}>
        {status === 401 && t('error.session')}
        {status === 403 && (forbiddenMessage ?? t('error.forbidden'))}
        {status === 404 && (notFoundMessage ?? t('students.not-found'))}
        {status !== 401 && status !== 403 && status !== 404 && message}
      </InlineError>
      {status === 401 && (
        <Button
          variant="link"
          nativeButton={false}
          render={<Link to="/login" />}
          className={styles.login}
        >
          {t('navigation.login')}
        </Button>
      )}
    </div>
  )
}
