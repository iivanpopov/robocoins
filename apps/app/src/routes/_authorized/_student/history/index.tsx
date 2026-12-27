import { useTranslate } from "@kanjou/react"
import { IconButton } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"

import { getRewardHistoryQueryOptions, RewardHistory } from "#/routes/-features/transactions"
import { queryClient } from "#/routes/-lib/query"

import { useHistoryPage } from "./-hooks/use-history-page"

const HistoryPage = () => {
  const { state } = useHistoryPage()

  const t = useTranslate()

  return (
    <RewardHistory
      studentId={state.studentId}
      backLink={
        <IconButton nativeButton={false} render={<Link to="/" />} title={t("history.back")}>
          <ArrowLeftBoldIcon />
        </IconButton>
      }
    />
  )
}

export const Route = createFileRoute("/_authorized/_student/history/")({
  loader: async (props) => {
    await queryClient
      .infiniteQuery(getRewardHistoryQueryOptions(props.context.user.id))
      .catch(() => {})
  },
  component: HistoryPage,
})
