import { useTranslate } from "@kanjou/react"
import { IconButton, Loader, Typography } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"

import type { StudentProfileResponse } from "#/api/types"
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryOptions } from "#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet"
import { InlineError } from "#/routes/-components/inline-error"
import { Page } from "#/routes/-components/page"
import { queryClient } from "#/routes/-lib/query"
import { AchievementShowcaseItem } from "#/routes/_authorized/-components/achievements"

import { useAchievementsPage } from "./-hooks/use-achievements-page"

import styles from "./index.module.css"

const AchievementsPage = () => {
  const { state, functions } = useAchievementsPage()

  const t = useTranslate()

  return (
    <Page.Root render={<main />}>
      <Page.Header align="end" position="center">
        <IconButton nativeButton={false} render={<Link to="/" />} title={t("achievements.back")}>
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Typography variant="display" pixelify render={<Page.Title />}>
            {t.rich("achievements.title")}
          </Typography>
          <Page.Description>{t("achievements.description")}</Page.Description>
        </Page.Heading>
      </Page.Header>

      {state.isPending && <Loader grow role="status" aria-label={t("achievements.loading")} />}

      {state.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={state.isFetching}>
          {t("achievements.error")}
        </InlineError>
      )}

      {!state.isPending && !state.isError && !state.totalCount && (
        <p className={styles.notice}>{t("achievements.empty")}</p>
      )}

      {!state.isPending && !state.isError && !!state.totalCount && (
        <>
          <p className={styles.summary}>
            {t("achievements.earned-count", {
              earned: state.earnedCount,
              total: state.totalCount,
            })}
          </p>
          {state.earnedCount === state.totalCount && (
            <p className={styles.notice} role="status">
              {t("achievements.all-earned")}
            </p>
          )}
          <ul className={styles.grid}>
            {state.achievements.map((achievement) => (
              <li key={achievement.id}>
                <AchievementShowcaseItem
                  achievement={achievement}
                  earnedCoins={state.earnedCoins}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_student/achievements/")({
  loader: async (props) => {
    const profile = props.context.user as StudentProfileResponse
    await queryClient
      .query(
        getStudentAchievementProgressStudentStudentIdAchievementsGetQueryOptions({
          path: { student_id: profile.id },
        }),
      )
      .catch(() => {})
  },
  component: AchievementsPage,
})
