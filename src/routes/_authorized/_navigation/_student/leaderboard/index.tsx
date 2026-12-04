import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { IconButton, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError, PageLayout } from '#/routes/-components'

import { LeaderboardRow, OwnPlace, Podium } from '../-components/leaderboard'
import { useLeaderboardPage } from './-hooks'

import styles from './index.module.css'

const LEADERBOARD_MAX_RANK = 15

const LeaderboardPage = () => {
  const { state, queries, functions } = useLeaderboardPage()

  const t = useTranslate()

  const entries = state.entries.filter(
    (entry) => entry.rank > 3 && entry.rank <= LEADERBOARD_MAX_RANK,
  )

  return (
    <PageLayout.Root variant="comfortable" render={<main />} className={styles.page}>
      <PageLayout.Header align="end" position="center">
        <IconButton nativeButton={false} render={<Link to="/" />} title={t('navigation.home')}>
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('leaderboard.title')}</PageLayout.Title>
          <PageLayout.Description>{t('leaderboard.description')}</PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>
      {queries.rank.isPending && (
        <Loader grow role="status" aria-label={t('leaderboard.loading')} />
      )}
      {queries.rank.isError && (
        <InlineError onRetry={functions.handleRetryRank} isRetrying={queries.rank.isFetching}>
          {t('leaderboard.rank.error')}
        </InlineError>
      )}
      {queries.leaderboard.isPending && (
        <Loader grow role="status" aria-label={t('leaderboard.loading')} />
      )}
      {queries.leaderboard.isSuccess && !state.entries.length && (
        <p className={styles.description}>{t('leaderboard.empty')}</p>
      )}
      {!!state.entries.length && <Podium entries={state.entries} studentId={state.studentId} />}
      {!!state.ownEntry && state.ownEntry.rank > 3 && (
        <div className={styles.sticky}>
          <OwnPlace
            rank={state.ownEntry.rank}
            balance={state.ownEntry.balance}
            neededCoins={state.neededCoins}
          />
        </div>
      )}
      {queries.rank.isSuccess && !state.ownEntry && (
        <p className={styles.description}>{t('leaderboard.unranked')}</p>
      )}
      {!!entries.length && (
        <ol className={styles.list} aria-label={t('leaderboard.title')}>
          {entries.map((entry) => (
            <li
              key={entry.student_id}
              className={cn(entry.student_id === state.studentId && styles.current)}
            >
              <LeaderboardRow entry={entry} isCurrent={entry.student_id === state.studentId} />
            </li>
          ))}
        </ol>
      )}
      {queries.leaderboard.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={queries.leaderboard.isFetching}>
          {t('leaderboard.error')}
        </InlineError>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_student/leaderboard/')({
  component: LeaderboardPage,
})
