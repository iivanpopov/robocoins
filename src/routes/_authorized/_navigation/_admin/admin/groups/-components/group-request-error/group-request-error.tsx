import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components'

import type { GroupErrorKey } from '../../-lib'

import styles from './group-request-error.module.css'

export interface GroupRequestErrorProps {
  message: GroupErrorKey
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export const GroupRequestError = ({
  className,
  onRetry,
  isRetrying,
  message,
}: GroupRequestErrorProps) => {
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
          <span aria-hidden="true" className="i-ph:sign-in-bold" />
          {t('action.enter.title')}
        </Button>
      )}
    </div>
  )
}
