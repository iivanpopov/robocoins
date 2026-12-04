import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components'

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

export const StudentRequestError = (props: StudentRequestErrorProps) => {
  const t = useTranslate()

  return (
    <div className={cn(styles.wrapper, props.className)}>
      <InlineError onRetry={props.onRetry} isRetrying={props.isRetrying}>
        {props.status === 401 && t('error.session')}
        {props.status === 403 && (props.forbiddenMessage ?? t('error.forbidden'))}
        {props.status === 404 && (props.notFoundMessage ?? t('students.not-found'))}
        {props.status !== 401 && props.status !== 403 && props.status !== 404 && props.message}
      </InlineError>
      {props.status === 401 && (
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
