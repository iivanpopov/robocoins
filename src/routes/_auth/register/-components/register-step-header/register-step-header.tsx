import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'

import { Typography } from '#/components/ui/typography'
import { cn } from '#/utils/cn'

import { TOTAL_REGISTER_STEPS } from '../../-constants'
import type { RegisterStepSearch } from '../../-hooks'

import styles from './register-step-header.module.css'

interface RegisterStepHeaderProps {
  title: string
  description?: string
  step?: number
  backSearch?: RegisterStepSearch
  viewTransition?: ComponentProps<typeof Link>['viewTransition']
}

export const RegisterStepHeader = (props: RegisterStepHeaderProps) => {
  const t = useTranslate()
  const viewTransition = props.viewTransition ?? { types: ['slide-backward'] }

  return (
    <header className={styles.root}>
      {props.step === 1 && (
        <span className={cn('i-ph:coin-bold', styles.coin)} aria-hidden="true" />
      )}
      <div className={styles.row}>
        {props.backSearch && (
          <Link
            to="/register"
            search={props.backSearch}
            className={styles.back}
            aria-label={t('history.back')}
            viewTransition={viewTransition}
          >
            <span className="i-ph:caret-left-bold" aria-hidden="true" />
          </Link>
        )}
        {props.step === 1 && (
          <Link
            to="/login"
            className={styles.back}
            aria-label={t('history.back')}
            viewTransition={false}
          >
            <span className="i-ph:caret-left-bold" aria-hidden="true" />
          </Link>
        )}
        <div className={styles.heading}>
          {props.step && (
            <p className={styles.step}>
              {t('step.progress', { current: props.step, total: TOTAL_REGISTER_STEPS })}
            </p>
          )}
          <h1 className={styles.title}>{props.title}</h1>
        </div>
      </div>
      {props.description && (
        <Typography variant="caption" className={styles.description}>
          {props.description}
        </Typography>
      )}
    </header>
  )
}
