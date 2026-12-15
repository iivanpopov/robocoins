import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import MedalBoldIcon from '~icons/ph/medal-bold'
import PlusBoldIcon from '~icons/ph/plus-bold'

import { Button, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { AchievementRow } from './-components/achievement-row'
import { useAdminAchievementsPage } from './-hooks/use-admin-achievements-page'
import { getAchievementError } from './-lib/get-achievement-request-error'

import styles from './index.module.css'

const AdminAchievementsPage = () => {
  const { state, queries, functions } = useAdminAchievementsPage()

  const t = useTranslate()

  const error = getAchievementError(queries.achievements.error)
  const errorMessage = error ? t(error) : undefined

  return (
    <Page.Root className={styles.page}>
      <Page.Header position="center">
        <Page.Heading>
          <Page.Title>{t('admin.achievements.title')}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <Button nativeButton={false} render={<Link to="/admin/achievements/create" />}>
            <PlusBoldIcon />
            {t('admin.achievements.add')}
          </Button>
        </Page.Actions>
      </Page.Header>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <RequestError
          error={queries.achievements.error}
          fallback={t('admin.achievements.error.load')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {!state.isPending && !state.isError && !state.achievements.length && (
        <div className={styles.empty}>
          <MedalBoldIcon />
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
