import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import { Button, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { Page } from '#/routes/-components/page'

import { AchievementRow } from './-components'
import { useAdminAchievementsPage } from './-hooks'

import styles from './index.module.css'

const AdminAchievementsPage = () => {
  const { state, functions } = useAdminAchievementsPage()

  const t = useTranslate()

  return (
    <Page.Root className={styles.page}>
      <Page.Header position="center">
        <Page.Heading>
          <Page.Title>{t('admin.achievements.title')}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <Button nativeButton={false} render={<Link to="/admin/achievements/create" />}>
            <span className="i-ph:plus-bold" aria-hidden="true" />
            {t('admin.achievements.add')}
          </Button>
        </Page.Actions>
      </Page.Header>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={state.isFetching}>
          {t(state.errorMessage ?? 'admin.achievements.error.load')}
        </InlineError>
      )}

      {!state.isPending && !state.isError && !state.achievements.length && (
        <div className={styles.empty}>
          <span className="i-ph:medal-bold" aria-hidden="true" />
          <p>{t('admin.achievements.empty')}</p>
          <Button nativeButton={false} render={<Link to="/admin/achievements/create" />}>
            {t('admin.achievements.add')}
          </Button>
        </div>
      )}

      {!state.isPending && !state.isError && !!state.achievements.length && (
        <ul className={styles.list}>
          {state.achievements.map((achievement) => (
            <li key={achievement.id}>
              <AchievementRow achievement={achievement} />
            </li>
          ))}
        </ul>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/achievements/')({
  component: AdminAchievementsPage,
})
