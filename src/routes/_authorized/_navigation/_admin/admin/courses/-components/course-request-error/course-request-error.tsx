import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components'

import type { CourseError } from '../../-lib'

import styles from './course-request-error.module.css'

export interface CourseRequestErrorProps {
  message: CourseError
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export const CourseRequestError = ({
  className,
  onRetry,
  isRetrying,
  message,
}: CourseRequestErrorProps) => {
  const t = useTranslate()

  return (
    <div className={cn(styles.wrapper, className)}>
      <InlineError onRetry={onRetry} isRetrying={isRetrying}>
        {t(message)}
      </InlineError>
      {message === 'error.session' && (
        <Button
          variant="link"
          nativeButton={false}
          render={<Link to="/login" />}
          className={styles.login}
        >
          {t('action.enter.title')}
        </Button>
      )}
    </div>
  )
}
