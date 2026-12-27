import { useTranslate } from "@kanjou/react"
import {
  AlertDialog,
  Button,
  ChipGroup,
  IconButton,
  Loader,
  Popover,
  Progress,
} from "@robocoins/ui"
import { createFileRoute, notFound, useParams } from "@tanstack/react-router"
import * as v from "valibot"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import WarningCircleBoldIcon from "~icons/solar/danger-circle-bold"
import ArrowsClockwiseBoldIcon from "~icons/solar/refresh-linear"

import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from "#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet"
import { getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryOptions } from "#/api/hooks/useGetBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGet"
import { getStudentBalanceByIdStudentStudentIdBalanceGetQueryOptions } from "#/api/hooks/useGetStudentBalanceByIdStudentStudentIdBalanceGet"
import { getStudentByIdStudentStudentIdGetQueryOptions } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions } from "#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet"
import { BalanceChangeType } from "#/api/types"
import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { queryClient } from "#/routes/-lib/query"
import { getStudentTransactionsQueryOptions } from "#/routes/_authorized/_admin/admin/-lib/get-student-transactions-query-options"

import { CancelTransactionDialog } from "./-components/cancel-transaction-dialog"
import { TransactionRow } from "./-components/transaction-row"
import { BalanceMutationKind } from "./-constants"
import { useStudentBalancePage } from "./-hooks/use-student-balance-page"

import styles from "./index.module.css"

const BalanceStudentParamsSchema = v.object({
  studentId: v.pipe(
    v.string(),
    v.regex(/^\d+$/),
    v.transform(Number),
    v.safeInteger(),
    v.minValue(1),
  ),
})

const StudentBalancePage = () => {
  const params = useParams({
    from: "/_authorized/_admin/admin/people/students/$studentId/balance/",
  })

  return <StudentBalanceContent key={params.studentId} studentId={params.studentId} />
}

export const Route = createFileRoute(
  "/_authorized/_admin/admin/people/students/$studentId/balance/",
)({
  params: {
    parse: (params) => {
      const result = v.safeParse(BalanceStudentParamsSchema, params)
      if (!result.success) throw notFound()
      return result.output
    },
  },
  loader: async (props) => {
    const path = { student_id: props.params.studentId }

    await Promise.all([
      queryClient.query(getStudentByIdStudentStudentIdGetQueryOptions({ path })).catch(() => {}),
      queryClient
        .query(getStudentBalanceByIdStudentStudentIdBalanceGetQueryOptions({ path }))
        .catch(() => {}),
      queryClient
        .query(getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions({ path }))
        .catch(() => {}),
      queryClient
        .query(getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryOptions({ path }))
        .catch(() => {}),
      queryClient
        .query(getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions())
        .catch(() => {}),
      queryClient
        .infiniteQuery(getStudentTransactionsQueryOptions(props.params.studentId))
        .catch(() => {}),
    ])
  },
  component: StudentBalancePage,
})

interface StudentBalanceContentProps {
  studentId: number
}

const StudentBalanceContent = ({ studentId }: StudentBalanceContentProps) => {
  const { state, queries, mutations, functions } = useStudentBalancePage(studentId)

  const t = useTranslate()

  let changeBalanceDisabledReason: string | undefined
  if (!mutations.changeBalance.isPending && !!state.unknownResult) {
    changeBalanceDisabledReason = t("admin.operations.result.unknown-blocked")
  } else if (!mutations.changeBalance.isPending && !state.selectedReasons.length) {
    changeBalanceDisabledReason = t("award.submit.empty")
  }

  return (
    <Page.Root>
      <Page.Header position="center">
        <IconButton onClick={functions.handleBack} title={t("admin.balance.back")}>
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading className={styles.heading}>
          <Page.Title>{t("admin.balance.title")}</Page.Title>
          {!!state.studentName && (
            <Page.Description className={styles.student}>{state.studentName}</Page.Description>
          )}
        </Page.Heading>
      </Page.Header>

      {!!state.unknownResult && (
        <section className={styles.unknown} role="alert">
          <span aria-hidden="true" className={styles.unknownIcon}>
            <WarningCircleBoldIcon />
          </span>
          <div className={styles.unknownDetails}>
            <h2 className={styles.unknownTitle}>{t("admin.balance.unknown.title")}</h2>
            {state.unknownResult === BalanceMutationKind.Change && (
              <p className={styles.unknownDescription}>{t("admin.balance.unknown.change")}</p>
            )}
            {state.unknownResult === BalanceMutationKind.Cancel && (
              <p className={styles.unknownDescription}>{t("admin.balance.unknown.cancel")}</p>
            )}
            {state.isUnknownHistoryChecked && (
              <p className={styles.unknownSuccess}>{t("admin.balance.unknown.checked")}</p>
            )}
            {state.unknownReadError && (
              <p className={styles.unknownError} role="status">
                {t("admin.balance.unknown.verify-error")}
              </p>
            )}
          </div>
          {!state.isUnknownHistoryChecked && (
            <Button
              variant="ghost"
              onClick={functions.handleVerifyUnknownResult}
              disabled={state.isVerifyingUnknown}
              aria-busy={state.isVerifyingUnknown}
            >
              {state.isVerifyingUnknown && <Loader />}
              {t("admin.balance.unknown.verify")}
            </Button>
          )}
          {state.isUnknownHistoryChecked && (
            <Button variant="ghost" onClick={functions.handleAcknowledgeUnknownResult}>
              {t("balance.acknowledge")}
            </Button>
          )}
        </section>
      )}

      {state.readRefreshError && !state.unknownResult && (
        <section className={styles.unknown} role="alert">
          <span aria-hidden="true" className={styles.unknownIcon}>
            <ArrowsClockwiseBoldIcon />
          </span>
          <div className={styles.unknownDetails}>
            <h2 className={styles.unknownTitle}>{t("admin.balance.refresh.title")}</h2>
            <p className={styles.unknownDescription}>{t("admin.balance.refresh.error")}</p>
          </div>
          <Button
            variant="ghost"
            onClick={functions.handleRefreshReadData}
            disabled={state.isRefreshingRead}
            aria-busy={state.isRefreshingRead}
          >
            {state.isRefreshingRead && <Loader />}
            {t("admin.balance.refresh.action")}
          </Button>
        </section>
      )}

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t("admin.balance.summary.title")}</h2>
          <p className={styles.cardDescription}>{t("admin.balance.summary.description")}</p>
        </header>

        {state.summaryIsPending && !state.summaryIsError && <Loader grow />}
        {state.summaryIsError && (
          <RequestError
            error={state.summaryError}
            fallback={t("admin.balance.summary.error")}
            onRetry={functions.handleRetrySummary}
            isRetrying={state.summaryIsRetrying}
          />
        )}

        {!state.summaryIsPending && !state.summaryIsError && (
          <div className={styles.summary}>
            <div className={styles.metric}>
              <span className={styles.label}>{t("admin.balance.summary.balance")}</span>
              <span className={styles.balanceValue}>
                {t("coins.amount", { count: state.balance })}
              </span>
              <span className={styles.balanceUnit}>
                {t("coins.unit", { count: state.balance })}
              </span>
            </div>

            <div className={styles.metric}>
              <span className={styles.label}>{t("admin.balance.summary.reward")}</span>
              {!!state.rewardProgress?.current_goal && (
                <>
                  <span className={styles.rewardName}>
                    {state.rewardProgress.current_goal.name}
                  </span>
                  {state.rewardProgressPercent !== null && (
                    <Progress
                      max={100}
                      value={state.rewardProgressPercent}
                      aria-label={t("admin.balance.summary.reward")}
                    />
                  )}
                  <span className={styles.caption}>
                    {t("admin.balance.summary.reward-progress", {
                      saved: state.rewardProgress.balance,
                      price: state.rewardProgress.current_goal.price,
                    })}
                  </span>
                  {state.rewardProgress.coins_remaining !== null &&
                    state.rewardProgress.coins_remaining > 0 && (
                      <span className={styles.caption}>
                        {t("admin.balance.summary.reward-remaining", {
                          count: state.rewardProgress.coins_remaining,
                        })}
                      </span>
                    )}
                  {state.rewardProgress.coins_remaining === 0 && (
                    <span className={styles.rewardReady}>
                      {t("admin.balance.summary.reward-ready")}
                    </span>
                  )}
                </>
              )}
              {!state.rewardProgress?.current_goal && (
                <span className={styles.caption}>{t("admin.balance.summary.reward-none")}</span>
              )}
            </div>

            <div className={styles.metric}>
              <span className={styles.label}>{t("admin.balance.summary.rank")}</span>
              {!!state.rank && state.rank.rank > 0 && (
                <span className={styles.rankValue}>
                  {t("ranking.place", { rank: state.rank.rank })}
                </span>
              )}
              {(!state.rank || state.rank.rank <= 0) && (
                <span className={styles.caption}>{t("admin.balance.summary.rank-none")}</span>
              )}
            </div>
          </div>
        )}
      </article>

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t("balance.change")}</h2>
          <p className={styles.cardDescription}>{t("admin.balance.operation.description")}</p>
        </header>

        <ChipGroup.Root className={styles.directions} aria-label={t("balance.direction")}>
          {!mutations.changeBalance.isPending && !!state.unknownResult && (
            <>
              <Popover.Root>
                <Popover.Trigger
                  openOnHover
                  delay={150}
                  closeDelay={100}
                  render={
                    <ChipGroup.Item
                      type="button"
                      selected={state.direction === BalanceChangeType.Reward}
                      data-disabled=""
                      aria-disabled="true"
                    />
                  }
                >
                  {t("action.award")}
                </Popover.Trigger>
                <Popover.Content variant="hint" side="top">
                  <Popover.Description>
                    {t("admin.operations.result.unknown-blocked")}
                  </Popover.Description>
                </Popover.Content>
              </Popover.Root>
              <Popover.Root>
                <Popover.Trigger
                  openOnHover
                  delay={150}
                  closeDelay={100}
                  render={
                    <ChipGroup.Item
                      type="button"
                      selected={state.direction === BalanceChangeType.Punish}
                      data-disabled=""
                      aria-disabled="true"
                    />
                  }
                >
                  {t("action.deduct")}
                </Popover.Trigger>
                <Popover.Content variant="hint" side="top">
                  <Popover.Description>
                    {t("admin.operations.result.unknown-blocked")}
                  </Popover.Description>
                </Popover.Content>
              </Popover.Root>
            </>
          )}
          {(mutations.changeBalance.isPending || !state.unknownResult) && (
            <>
              <ChipGroup.Item
                selected={state.direction === BalanceChangeType.Reward}
                disabled={mutations.changeBalance.isPending}
                onClick={() => functions.handleDirectionChange(BalanceChangeType.Reward)}
              >
                {t("action.award")}
              </ChipGroup.Item>
              <ChipGroup.Item
                selected={state.direction === BalanceChangeType.Punish}
                disabled={mutations.changeBalance.isPending}
                onClick={() => functions.handleDirectionChange(BalanceChangeType.Punish)}
              >
                {t("action.deduct")}
              </ChipGroup.Item>
            </>
          )}
        </ChipGroup.Root>

        {queries.reasons.isPending && <Loader grow />}
        {queries.reasons.isError && (
          <RequestError
            error={queries.reasons.error}
            fallback={t("reasons.error.load")}
            onRetry={functions.handleRetryReasons}
            isRetrying={queries.reasons.isFetching}
          />
        )}

        {!queries.reasons.isPending && !queries.reasons.isError && (
          <>
            {!!state.reasons.length && (
              <ChipGroup.Root wrap aria-label={t("admin.balance.operation.reasons")}>
                {state.reasons.map((reason) => (
                  <ChipGroup.Item
                    key={reason}
                    selected={state.selectedReasons.includes(reason)}
                    disabled={
                      mutations.changeBalance.isPending ||
                      !!state.pendingDeductionReasons ||
                      !!state.unknownResult
                    }
                    onClick={() => functions.handleReasonToggle(reason)}
                  >
                    {t.unsafe(`reason.${reason}`)}
                  </ChipGroup.Item>
                ))}
              </ChipGroup.Root>
            )}
            {!state.reasons.length && (
              <p className={styles.empty}>{t("admin.balance.operation.reasons-empty")}</p>
            )}
            {!!changeBalanceDisabledReason && (
              <Popover.Root>
                <Popover.Trigger
                  openOnHover
                  delay={150}
                  closeDelay={100}
                  render={
                    <Button
                      type="button"
                      className={styles.submit}
                      data-disabled=""
                      aria-disabled="true"
                    />
                  }
                >
                  {t("balance.change")}
                </Popover.Trigger>
                <Popover.Content variant="hint" side="top">
                  <Popover.Description>{changeBalanceDisabledReason}</Popover.Description>
                </Popover.Content>
              </Popover.Root>
            )}
            {!changeBalanceDisabledReason && (
              <Button
                className={styles.submit}
                disabled={mutations.changeBalance.isPending}
                aria-busy={mutations.changeBalance.isPending}
                onClick={functions.handleChangeSubmit}
              >
                {mutations.changeBalance.isPending && <Loader />}
                {t("balance.change")}
              </Button>
            )}
          </>
        )}

        {mutations.changeBalance.isError && !state.unknownResult && (
          <RequestError
            error={mutations.changeBalance.error}
            fallback={t("admin.balance.operation.error")}
          />
        )}
      </article>

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t("admin.balance.history.title")}</h2>
          <p className={styles.cardDescription}>{t("admin.balance.history.description")}</p>
        </header>

        {queries.history.isPending && (
          <div role="status" aria-label={t("history.loading")}>
            <Loader grow />
          </div>
        )}
        {queries.history.isError && (
          <RequestError
            error={queries.history.error}
            fallback={t("admin.balance.history.error")}
            onRetry={functions.handleRetryHistory}
            isRetrying={queries.history.isFetching}
          />
        )}
        {queries.history.isSuccess && !state.transactions.length && (
          <p className={styles.empty} role="status">
            {t("admin.balance.history.empty")}
          </p>
        )}
        {!!state.transactions.length && (
          <ol className={styles.history}>
            {state.transactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                isCancelDisabled={state.isCancelling || !!state.unknownResult}
                onCancel={functions.handleRequestCancel}
              />
            ))}
          </ol>
        )}
        {queries.history.isFetchingNextPage && (
          <div role="status" aria-label={t("history.loading")}>
            <Loader grow />
          </div>
        )}
        {queries.history.hasNextPage && !queries.history.isError && (
          <Button
            variant="ghost"
            onClick={functions.handleLoadMore}
            disabled={queries.history.isFetching}
            aria-busy={queries.history.isFetchingNextPage}
          >
            {t("admin.balance.history.load-more")}
          </Button>
        )}
        {queries.history.isSuccess &&
          !queries.history.hasNextPage &&
          !!state.transactions.length && (
            <p className={styles.status} role="status">
              {t("admin.balance.history.end")}
            </p>
          )}
      </article>

      <CancelTransactionDialog
        isOpen={!!state.pendingCancelTransaction}
        transaction={state.pendingCancelTransaction}
        isPending={state.isCancelling}
        error={mutations.cancelTransaction.error}
        onOpenChange={functions.handleCancelDialogOpenChange}
        onConfirm={functions.handleConfirmCancel}
      />

      <AlertDialog.Root
        open={!!state.pendingDeductionReasons}
        onOpenChange={functions.handleDeductionDialogOpenChange}
      >
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t("balance.deduct.confirm-title")}</AlertDialog.Title>
            {!!state.pendingDeductionReasons && (
              <AlertDialog.Description>
                {t("admin.balance.operation.confirm.description", {
                  reasons: state.pendingDeductionReasons
                    .map((reason) => t.unsafe(`reason.${reason}`))
                    .join(", "),
                })}
              </AlertDialog.Description>
            )}
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel disabled={mutations.changeBalance.isPending}>
              {t("action.cancel")}
            </AlertDialog.Cancel>
            <AlertDialog.Action
              data-variant="danger"
              onClick={functions.handleConfirmDeduction}
              disabled={mutations.changeBalance.isPending}
              aria-busy={mutations.changeBalance.isPending}
            >
              {mutations.changeBalance.isPending && <Loader />}
              {t("action.deduct")}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </Page.Root>
  )
}
