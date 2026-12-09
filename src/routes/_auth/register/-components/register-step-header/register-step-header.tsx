import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'

import { Typography } from '#/components/ui/typography'
import { cn } from '#/lib/cn'

import { TOTAL_REGISTER_STEPS } from '../../-constants/constants'
import type { RegisterStepSearch } from '../../-hooks/use-register-category-step'

import styles from './register-step-header.module.css'

interface RegisterStepHeaderProps {
  title: string
  description?: string
  step?: number
  backSearch?: RegisterStepSearch
  viewTransition?: ComponentProps<typeof Link>['viewTransition']
}

export const RegisterStepHeader = ({
  viewTransition = { types: ['slide-backward'] },
  step,
  backSearch,
  title,
  description,
}: RegisterStepHeaderProps) => {
  const t = useTranslate()

  return (
    <header className={styles.root}>
      {step === 1 && <span className={cn('i-ph:coin-bold', styles.coin)} aria-hidden="true" />}
      <div className={styles.row}>
        {!!backSearch && (
          <Link
            to="/register"
            search={backSearch}
            className={styles.back}
            aria-label={t('history.back')}
            viewTransition={viewTransition}
          >
            <span className="i-ph:caret-left-bold" aria-hidden="true" />
          </Link>
        )}
        {step === 1 && (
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
          {!!step && (
            <p className={styles.step}>
              {t('step.progress', { current: step, total: TOTAL_REGISTER_STEPS })}
            </p>
          )}
          <h1 className={styles.title}>{title}</h1>
        </div>
      </div>
      {!!description && (
        <Typography variant="caption" className={styles.description}>
          {description}
        </Typography>
      )}
    </header>
  )
}
