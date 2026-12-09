import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import { Button, Typography } from '#/components/ui'
import { cn } from '#/lib/cn'

import { AuthLayout } from '../-components/auth-layout'
import { useRealNamePage } from './-hooks/use-real-name-page'

import styles from './index.module.css'

const RouteComponent = () => {
  const { functions } = useRealNamePage()

  const t = useTranslate()

  return (
    <AuthLayout.Root className={styles.root}>
      <AuthLayout.Top>
        <div className={styles.content}>
          <span aria-hidden="true" className={cn('i-ph:smiley-wink-bold', styles.icon)} />
          <AuthLayout.Title className={styles.title}>{t('step.name.meme.title')}</AuthLayout.Title>
          <Typography variant="caption" className={styles.caption}>
            {t('step.name.meme.description')}
          </Typography>
        </div>
      </AuthLayout.Top>

      <AuthLayout.Bottom>
        <Button size="lg" type="button" onClick={functions.handleReturn}>
          {t('step.name.meme.action')}
        </Button>
      </AuthLayout.Bottom>
    </AuthLayout.Root>
  )
}

export const Route = createFileRoute('/_auth/real-name/')({
  component: RouteComponent,
})
