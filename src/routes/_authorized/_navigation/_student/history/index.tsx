import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { IconButton } from '#/components/ui'
import { queryClient } from '#/routes/-lib/query'
import {
  getRewardHistoryQueryOptions,
  RewardHistory,
} from '#/routes/_authorized/-components/reward-history'

import { useHistoryPage } from './-hooks/use-history-page'

const HistoryPage = () => {
  const { state } = useHistoryPage()

  const t = useTranslate()

  return (
    <RewardHistory
      studentId={state.studentId}
      backLink={
        <IconButton nativeButton={false} render={<Link to="/" />} title={t('history.back')}>
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
      }
    />
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_student/history/')({
  loader: async (props) => {
    await queryClient
      .infiniteQuery(getRewardHistoryQueryOptions(props.context.user!.id))
      .catch(() => undefined)
  },
  component: HistoryPage,
})
