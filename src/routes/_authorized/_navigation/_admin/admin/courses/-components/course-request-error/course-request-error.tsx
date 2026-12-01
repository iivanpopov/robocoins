import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { cn } from '#/utils/cn'

import type { CourseErrorKey } from '../../-types'

import styles from './course-request-error.module.css'

export interface CourseRequestErrorProps {
  messageKey: CourseErrorKey
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export const CourseRequestError = ({
  messageKey,
  onRetry,
  isRetrying,
  className,
}: CourseRequestErrorProps) => {
  const t = useTranslate()

  return (
    <div className={cn(styles.wrapper, className)}>
      <InlineError onRetry={onRetry} isRetrying={isRetrying}>
        {t(messageKey)}
      </InlineError>
      {messageKey === 'error.session' && (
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
