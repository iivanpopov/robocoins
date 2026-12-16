import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { IconButton } from '#/components/ui'
import { getRewardHistoryQueryOptions, RewardHistory } from '#/routes/-features/transactions'
import { queryClient } from '#/routes/-lib/query'

import { useHistoryPage } from './-hooks/use-history-page'

const HistoryPage = () => {
  const { state } = useHistoryPage()

  const t = useTranslate()

  return (
    <RewardHistory
      studentId={state.studentId}
      backLink={
        <IconButton nativeButton={false} render={<Link to="/" />} title={t('history.back')}>
          <ArrowLeftBoldIcon />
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
