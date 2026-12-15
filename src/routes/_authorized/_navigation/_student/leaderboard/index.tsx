import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { IconButton, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components/inline-error'
import { Page } from '#/routes/-components/page'

import { LeaderboardRow, OwnPlace, Podium } from '../-components/leaderboard'

import { useLeaderboardPage } from './-hooks/use-leaderboard-page'

import styles from './index.module.css'

const LEADERBOARD_MAX_RANK = 15

const LeaderboardPage = () => {
  const { state, queries, functions } = useLeaderboardPage()

  const t = useTranslate()

  const entries = state.entries.filter(
    (entry) => entry.rank > 3 && entry.rank <= LEADERBOARD_MAX_RANK,
  )

  return (
    <Page.Root render={<main />} className={styles.page}>
      <Page.Header align="end" position="center">
        <IconButton nativeButton={false} render={<Link to="/" />} title={t('navigation.home')}>
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('leaderboard.title')}</Page.Title>
          <Page.Description>{t('leaderboard.description')}</Page.Description>
        </Page.Heading>
      </Page.Header>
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
              data-current={entry.student_id === state.studentId || undefined}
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
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_student/leaderboard/')({
  component: LeaderboardPage,
})
