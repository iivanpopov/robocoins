import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { cn } from '#/utils/cn'

import type { GroupErrorKey } from '../../-types'

import styles from './group-request-error.module.css'

export interface GroupRequestErrorProps {
  messageKey: GroupErrorKey
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export function GroupRequestError({
  messageKey,
  onRetry,
  isRetrying,
  className,
}: GroupRequestErrorProps) {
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
          <span aria-hidden="true" className="i-ph:sign-in-bold" />
          {t('action.enter.title')}
        </Button>
      )}
    </div>
  )
}
