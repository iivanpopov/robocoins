import { useTranslate } from "@kanjou/react"
import {
  AlertDialog,
  Button,
  ChipGroup,
  IconButton,
  InputGroup,
  Loader,
  Popover,
} from "@robocoins/ui"
import { VisuallyHidden } from "@robocoins/ui/visually-hidden"
import { createFileRoute, Link } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"

import { getAllStudentsStudentGetQueryOptions } from "#/api/hooks/useGetAllStudentsStudentGet"
import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from "#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet"
import { BalanceChangeType } from "#/api/types"
import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { queryClient } from "#/routes/-lib/query"

import { BulkStudentRow } from "./-components/bulk-student-row"
import { OperationSummary } from "./-components/operation-summary"
import { OperationsLinks } from "./-components/operations-links"
import { StudentOperationResultRow } from "./-components/student-operation-result-row"
import { OperationBatchKind } from "./-constants"
import { useOperationsPage } from "./-hooks/use-operations-page"

import styles from "./index.module.css"

const OperationsPage = () => {
  const { state, queries, functions } = useOperationsPage()

  const t = useTranslate()

  let submitDisabledReason: string | undefined
  if (!state.isRunning && state.hasUnresolvedUnknown) {
    submitDisabledReason = t("admin.operations.result.unknown-blocked")
  } else if (
    !state.isRunning &&
    !state.studentsIsPending &&
    !state.studentsIsError &&
    !state.selectedCount
  ) {
    submitDisabledReason = t("admin.operations.students.none-selected")
  } else if (
    !state.isRunning &&
    !state.reasonsIsPending &&
    !state.reasonsIsError &&
    !state.selectedReasons.length
  ) {
    submitDisabledReason = t("award.submit.empty")
  }

  return (
    <Page.Root className={styles.page}>
      <VisuallyHidden role="status">
        {!!state.results.length && !state.isRunning && !state.pendingCount && (
          <>
            {t("admin.operations.result.success-count", { count: state.successCount })}.{" "}
            {t("admin.operations.result.failure-count", { count: state.failureCount })}.{" "}
            {t("admin.operations.result.unknown-count", { count: state.unknownCount })}.{" "}
            {state.hasUnresolvedUnknown && t("admin.operations.result.unknown-blocked")}
          </>
        )}
      </VisuallyHidden>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin" />}
          title={t("navigation.groups")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t("admin.operations.title")}</Page.Title>
        </Page.Heading>
      </Page.Header>

      <OperationsLinks />

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t("admin.operations.bulk.title")}</h2>
        </header>

        {state.studentsIsPending && <Loader grow label={t("status.loading")} />}
        {state.studentsIsError && (
          <RequestError
            error={queries.students.error}
            fallback={t("students.error.load")}
            onRetry={functions.handleRetryStudents}
            isRetrying={state.studentsIsFetching}
          />
        )}

        {!state.studentsIsPending && !state.studentsIsError && (
          <>
            {!state.totalCount && <p className={styles.empty}>{t("students.empty")}</p>}
            {!!state.totalCount && (
              <>
                <InputGroup.Root>
                  <InputGroup.Addon aria-hidden="true">
                    <MagnifyingGlassBoldIcon />
                  </InputGroup.Addon>
                  <InputGroup.Input
                    type="search"
                    value={state.query}
                    onChange={(event) => functions.handleQueryChange(event.target.value)}
                    placeholder={t("admin.operations.students.search-placeholder")}
                    aria-label={t("admin.operations.students.search-label")}
                    autoComplete="off"
                  />
                </InputGroup.Root>

                <div className={styles.summary}>
                  <span>{t("admin.operations.students.found", { count: state.foundCount })}</span>
                  <span>
                    {t("admin.operations.students.selected", { count: state.selectedCount })}
                  </span>
                </div>

                <div className={styles.selectionActions}>
                  {!state.isRunning && !state.foundCount && (
                    <Popover.Root>
                      <Popover.Trigger
                        openOnHover
                        delay={150}
                        closeDelay={100}
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            data-disabled=""
                            aria-disabled="true"
                          />
                        }
                      >
                        {t("admin.operations.students.select-found")}
                      </Popover.Trigger>
                      <Popover.Content variant="hint" side="top">
                        <Popover.Description>{t("students.empty-filtered")}</Popover.Description>
                      </Popover.Content>
                    </Popover.Root>
                  )}
                  {(state.isRunning || !!state.foundCount) && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={functions.handleSelectFiltered}
                      disabled={state.isRunning}
                    >
                      {t("admin.operations.students.select-found")}
                    </Button>
                  )}
                  {!state.isRunning && !state.selectedCount && (
                    <Popover.Root>
                      <Popover.Trigger
                        openOnHover
                        delay={150}
                        closeDelay={100}
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            data-disabled=""
                            aria-disabled="true"
                          />
                        }
                      >
                        {t("admin.operations.students.clear")}
                      </Popover.Trigger>
                      <Popover.Content variant="hint" side="top">
                        <Popover.Description>
                          {t("admin.operations.students.none-selected")}
                        </Popover.Description>
                      </Popover.Content>
                    </Popover.Root>
                  )}
                  {(state.isRunning || !!state.selectedCount) && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={functions.handleClearSelection}
                      disabled={state.isRunning}
                    >
                      {t("admin.operations.students.clear")}
                    </Button>
                  )}
                </div>

                {!state.foundCount && (
                  <p className={styles.empty}>{t("students.empty-filtered")}</p>
                )}
                {!!state.foundCount && (
                  <div className={styles.students}>
                    {state.filteredStudents.map((student) => (
                      <BulkStudentRow
                        key={student.id}
                        student={student}
                        isSelected={state.selectedIds.includes(student.id)}
                        isDisabled={state.isRunning}
                        onToggle={functions.handleStudentToggle}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

        <ChipGroup.Root className={styles.directions} aria-label={t("balance.direction")}>
          <ChipGroup.Item
            selected={state.direction === BalanceChangeType.Reward}
            disabled={state.isRunning}
            onClick={() => functions.handleDirectionChange(BalanceChangeType.Reward)}
          >
            {t("action.award")}
          </ChipGroup.Item>
          <ChipGroup.Item
            selected={state.direction === BalanceChangeType.Punish}
            disabled={state.isRunning}
            onClick={() => functions.handleDirectionChange(BalanceChangeType.Punish)}
          >
            {t("action.deduct")}
          </ChipGroup.Item>
        </ChipGroup.Root>

        {state.reasonsIsPending && <Loader grow label={t("status.loading")} />}
        {state.reasonsIsError && (
          <RequestError
            error={queries.reasons.error}
            fallback={t("reasons.error.load")}
            onRetry={functions.handleRetryReasons}
            isRetrying={state.reasonsIsFetching}
          />
        )}

        {!state.reasonsIsPending && !state.reasonsIsError && (
          <>
            {!!state.reasons.length && (
              <ChipGroup.Root wrap aria-label={t("admin.balance.operation.reasons")}>
                {state.reasons.map((reason) => (
                  <ChipGroup.Item
                    key={reason}
                    selected={state.selectedReasons.includes(reason)}
                    disabled={state.isRunning}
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
          </>
        )}

        {state.hasUnresolvedUnknown && (
          <p className={styles.warning}>{t("admin.operations.result.unknown-blocked")}</p>
        )}

        {!!submitDisabledReason && (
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
              {t("admin.operations.bulk.submit")}
            </Popover.Trigger>
            <Popover.Content variant="hint" side="top">
              <Popover.Description>{submitDisabledReason}</Popover.Description>
            </Popover.Content>
          </Popover.Root>
        )}
        {!submitDisabledReason && (
          <Button
            className={styles.submit}
            disabled={
              !state.selectedCount ||
              !state.selectedReasons.length ||
              state.isRunning ||
              state.hasUnresolvedUnknown ||
              state.studentsIsPending ||
              state.studentsIsError ||
              state.reasonsIsPending ||
              state.reasonsIsError
            }
            aria-busy={state.isRunning}
            onClick={functions.handleRequestSubmit}
          >
            {state.isRunning && <Loader />}
            {t("admin.operations.bulk.submit")}
          </Button>
        )}
      </article>

      {!!state.results.length && (
        <article className={styles.card}>
          <header className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>{t("admin.operations.result.title")}</h2>
            {!!state.batchSnapshot && (
              <p className={styles.batchSummary}>
                {t("admin.operations.result.batch", {
                  direction: state.batchSnapshot
                    ? t.unsafe(`admin.operations.direction.${state.batchSnapshot.direction}`)
                    : "",
                  reasons: (state.batchSnapshot?.reasons ?? [])
                    .map((reason) => t.unsafe(`reason.${reason}`))
                    .join(", "),
                })}
              </p>
            )}
          </header>

          <OperationSummary
            successCount={state.successCount}
            failureCount={state.failureCount}
            unknownCount={state.unknownCount}
            retryableCount={state.retryableCount}
            pendingCount={state.pendingCount}
            hasUnresolvedUnknown={state.hasUnresolvedUnknown}
            canAcknowledgeUnknown={state.canAcknowledgeUnknown}
            isRunning={state.isRunning}
            hasRefreshError={state.refreshError}
            isRefreshing={state.isRefreshing}
            onRetryFailed={functions.handleRequestRetry}
            onAcknowledgeUnknown={functions.handleAcknowledgeUnknownResults}
            onRefreshData={functions.handleRefreshData}
          />

          <ol className={styles.results}>
            {state.results.map((result) => (
              <StudentOperationResultRow
                key={result.studentId}
                result={result}
                isRunning={state.isRunning}
                onCheckHistory={functions.handleCheckHistory}
              />
            ))}
          </ol>
        </article>
      )}

      <AlertDialog.Root
        open={!!state.pendingOperation}
        onOpenChange={functions.handleConfirmOpenChange}
      >
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t("admin.operations.confirm.title")}</AlertDialog.Title>
            {state.pendingOperation?.kind !== OperationBatchKind.Retry && (
              <AlertDialog.Description>
                {t("admin.operations.confirm.description", {
                  count: state.pendingOperation?.studentIds.length ?? 0,
                  direction: state.pendingOperation
                    ? t.unsafe(`admin.operations.direction.${state.pendingOperation.direction}`)
                    : "",
                  reasons: (state.pendingOperation?.reasons ?? [])
                    .map((reason) => t.unsafe(`reason.${reason}`))
                    .join(", "),
                })}
              </AlertDialog.Description>
            )}
            {state.pendingOperation?.kind === OperationBatchKind.Retry && (
              <AlertDialog.Description>
                {t("admin.operations.confirm.retry-description", {
                  count: state.pendingOperation?.studentIds.length ?? 0,
                  direction: state.pendingOperation
                    ? t.unsafe(`admin.operations.direction.${state.pendingOperation.direction}`)
                    : "",
                  reasons: (state.pendingOperation?.reasons ?? [])
                    .map((reason) => t.unsafe(`reason.${reason}`))
                    .join(", "),
                })}
              </AlertDialog.Description>
            )}
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel disabled={state.isRunning}>{t("action.cancel")}</AlertDialog.Cancel>
            <AlertDialog.Action
              onClick={functions.handleConfirm}
              disabled={state.isRunning}
              aria-busy={state.isRunning}
            >
              {state.isRunning && <Loader />}
              {state.pendingOperation?.kind !== OperationBatchKind.Retry &&
                t("admin.operations.confirm.action")}
              {state.pendingOperation?.kind === OperationBatchKind.Retry &&
                t("admin.operations.confirm.retry-action")}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_admin/admin/operations/")({
  loader: async () => {
    await Promise.all([
      queryClient.query(getAllStudentsStudentGetQueryOptions()).catch(() => {}),
      queryClient
        .query(getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions())
        .catch(() => {}),
    ])
  },
  component: OperationsPage,
})
