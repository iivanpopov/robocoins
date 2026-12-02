import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { cn } from '#/utils/cn'

import type { GroupErrorKey } from '../../-types'

import styles from './group-request-error.module.css'

export interface GroupRequestErrorProps {
  message: GroupErrorKey
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
}

export const GroupRequestError = (props: GroupRequestErrorProps) => {
  const t = useTranslate()

  return (
    <div className={cn(styles.wrapper, props.className)}>
      <InlineError onRetry={props.onRetry} isRetrying={props.isRetrying}>
        {t(props.message)}
      </InlineError>
      {props.message === 'error.session' && (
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
