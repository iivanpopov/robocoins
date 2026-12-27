import { useTranslate } from "@kanjou/react"
import { Loader, SectionHeader } from "@robocoins/ui"
import { Link } from "@tanstack/react-router"

import AltArrowRightBoldIcon from "~icons/solar/alt-arrow-right-linear"

import { InlineError } from "#/routes/-components/inline-error"

import { OwnPlace } from "./components/own-place"
import { Podium } from "./components/podium"
import { useWeeklyLeaderboard } from "./hooks/use-weekly-leaderboard"

import styles from "./leaderboard.module.css"

export const LeaderboardPreview = () => {
  const { state, queries, functions } = useWeeklyLeaderboard(3)
  const t = useTranslate()

  return (
    <section className={styles.preview} aria-labelledby="leaderboard-preview-title">
      <SectionHeader.Root render={<div />}>
        <SectionHeader.Title id="leaderboard-preview-title" pixelify>
          {t.rich("leaderboard.heading")}
        </SectionHeader.Title>
        <SectionHeader.Action>
          <SectionHeader.Link render={<Link to="/leaderboard" />}>
            {t("leaderboard.all")}
            <AltArrowRightBoldIcon />
          </SectionHeader.Link>
        </SectionHeader.Action>
      </SectionHeader.Root>
      <p className={styles.description}>{t("leaderboard.description")}</p>
      {queries.leaderboard.isPending && (
        <Loader grow role="status" aria-label={t("leaderboard.loading")} />
      )}
      {queries.leaderboard.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={queries.leaderboard.isFetching}>
          {t("leaderboard.error")}
        </InlineError>
      )}
      {queries.leaderboard.isSuccess && !state.entries.length && (
        <p className={styles.description}>{t("leaderboard.empty")}</p>
      )}
      {!!state.entries.length && <Podium entries={state.entries} studentId={state.studentId} />}
      {!state.isInPreview && (
        <div className={styles.own}>
          {queries.rank.isPending && (
            <Loader grow role="status" aria-label={t("leaderboard.loading")} />
          )}
          {queries.rank.isError && (
            <InlineError onRetry={functions.handleRetryRank} isRetrying={queries.rank.isFetching}>
              {t("leaderboard.rank.error")}
            </InlineError>
          )}
          {!!state.ownEntry && (
            <OwnPlace
              rank={state.ownEntry.rank}
              balance={state.ownEntry.balance}
              neededCoins={state.neededCoins}
            />
          )}
          {queries.rank.isSuccess && !state.ownEntry && (
            <p className={styles.description}>{t("leaderboard.unranked")}</p>
          )}
        </div>
      )}
    </section>
  )
}
