import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import { Button, Loader, Typography } from '#/components/ui'
import { cn } from '#/lib/cn'

import { AuthLayout } from '../-components/auth-layout'
import { useReportPage } from './-hooks/use-report-page'

import styles from './index.module.css'

const RouteComponent = () => {
  const { state, functions } = useReportPage()

  const t = useTranslate()

  return (
    <AuthLayout.Root className={styles.root}>
      <AuthLayout.Top>
        <div className={styles.content}>
          {state.isSending && (
            <>
              <Loader label={t('step.name.report.sending')} className={styles.loader} />
              <Typography variant="caption" className={styles.caption}>
                {t('step.name.report.sending')}
              </Typography>
            </>
          )}

          {state.isSent && (
            <>
              <span aria-hidden="true" className={cn('i-ph:check-bold', styles.icon)} />
              <AuthLayout.Title className={styles.title}>
                {t('step.name.report.title')}
              </AuthLayout.Title>
            </>
          )}
        </div>
      </AuthLayout.Top>

      {state.isSent && (
        <AuthLayout.Bottom>
          <Button
            size="lg"
            type="button"
            disabled={state.isCoolingDown}
            onClick={functions.handleReturn}
          >
            {state.isCoolingDown &&
              t('step.name.report.cooldown', { seconds: state.cooldownSeconds })}
            {!state.isCoolingDown && t('step.name.report.action')}
          </Button>
        </AuthLayout.Bottom>
      )}
    </AuthLayout.Root>
  )
}

export const Route = createFileRoute('/_auth/report/')({
  component: RouteComponent,
})
