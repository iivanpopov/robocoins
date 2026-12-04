import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { getAllStudentsStudentGetQueryOptions } from '#/api/hooks/useGetAllStudentsStudentGet'
import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { BalanceChangeType } from '#/api/types'
import { AlertDialog, Button, Chip, IconButton, InputGroup, Loader } from '#/components/ui'
import { VisuallyHidden } from '#/components/ui/visually-hidden'
import { PageLayout } from '#/routes/-components/page-layout'

import { ApiErrorNotice } from '../-components'
import {
  BulkStudentRow,
  OperationSummary,
  OperationsLinks,
  StudentOperationResultRow,
} from './-components'
import { OperationBatchKind } from './-constants'
import { useOperationsPage } from './-hooks'

import styles from './index.module.css'

const OperationsPage = () => {
  const { state, functions } = useOperationsPage()

  const t = useTranslate()

  return (
    <PageLayout.Root className={styles.page}>
      <VisuallyHidden role="status">
        {!!state.results.length && !state.isRunning && !state.pendingCount && (
          <>
            {t('admin.operations.result.success-count', { count: state.successCount })}.{' '}
            {t('admin.operations.result.failure-count', { count: state.failureCount })}.{' '}
            {t('admin.operations.result.unknown-count', { count: state.unknownCount })}.{' '}
            {state.hasUnresolvedUnknown && t('admin.operations.result.unknown-blocked')}
          </>
        )}
      </VisuallyHidden>
      <PageLayout.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin" />}
          title={t('navigation.groups')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.operations.title')}</PageLayout.Title>
        </PageLayout.Heading>
      </PageLayout.Header>

      <OperationsLinks />

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t('admin.operations.bulk.title')}</h2>
        </header>

        {state.studentsIsPending && <Loader grow label={t('status.loading')} />}
        {state.studentsIsError && !!state.studentsErrorKind && (
          <ApiErrorNotice
            kind={state.studentsErrorKind}
            fallback={t('students.error.load')}
            onRetry={functions.handleRetryStudents}
            isRetrying={state.studentsIsFetching}
            onLogin={functions.handleLogin}
          />
        )}

        {!state.studentsIsPending && !state.studentsIsError && (
          <>
            {!state.totalCount && <p className={styles.empty}>{t('students.empty')}</p>}
            {!!state.totalCount && (
              <>
                <InputGroup.Root>
                  <InputGroup.Addon aria-hidden="true">
                    <span className="i-ph:magnifying-glass-bold" />
                  </InputGroup.Addon>
                  <InputGroup.Input
                    type="search"
                    value={state.query}
                    onChange={(event) => functions.handleQueryChange(event.target.value)}
                    placeholder={t('admin.operations.students.search-placeholder')}
                    aria-label={t('admin.operations.students.search-label')}
                    autoComplete="off"
                  />
                </InputGroup.Root>

                <div className={styles.summary}>
                  <span>{t('admin.operations.students.found', { count: state.foundCount })}</span>
                  <span>
                    {t('admin.operations.students.selected', { count: state.selectedCount })}
                  </span>
                </div>

                <div className={styles.selectionActions}>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={functions.handleSelectFiltered}
                    disabled={state.isRunning || !state.foundCount}
                  >
                    {t('admin.operations.students.select-found')}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={functions.handleClearSelection}
                    disabled={state.isRunning || !state.selectedCount}
                  >
                    {t('admin.operations.students.clear')}
                  </Button>
                </div>

                {!state.foundCount && (
                  <p className={styles.empty}>{t('students.empty-filtered')}</p>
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

        <div className={styles.directions} role="group" aria-label={t('balance.direction')}>
          <Chip
            selected={state.direction === BalanceChangeType.Reward}
            disabled={state.isRunning}
            onClick={() => functions.handleDirectionChange(BalanceChangeType.Reward)}
          >
            {t('action.award')}
          </Chip>
          <Chip
            selected={state.direction === BalanceChangeType.Punish}
            disabled={state.isRunning}
            onClick={() => functions.handleDirectionChange(BalanceChangeType.Punish)}
          >
            {t('action.deduct')}
          </Chip>
        </div>

        {state.reasonsIsPending && <Loader grow label={t('status.loading')} />}
        {state.reasonsIsError && !!state.reasonsErrorKind && (
          <ApiErrorNotice
            kind={state.reasonsErrorKind}
            fallback={t('reasons.error.load')}
            onRetry={functions.handleRetryReasons}
            isRetrying={state.reasonsIsFetching}
            onLogin={functions.handleLogin}
          />
        )}

        {!state.reasonsIsPending && !state.reasonsIsError && (
          <>
            {!!state.reasons.length && (
              <div
                className={styles.reasons}
                role="group"
                aria-label={t('admin.balance.operation.reasons')}
              >
                {state.reasons.map((reason) => (
                  <Chip
                    key={reason}
                    selected={state.selectedReasons.includes(reason)}
                    disabled={state.isRunning}
                    onClick={() => functions.handleReasonToggle(reason)}
                  >
                    {t.unsafe(`reason.${reason}`)}
                  </Chip>
                ))}
              </div>
            )}
            {!state.reasons.length && (
              <p className={styles.empty}>{t('admin.balance.operation.reasons-empty')}</p>
            )}
          </>
        )}

        {state.hasUnresolvedUnknown && (
          <p className={styles.warning}>{t('admin.operations.result.unknown-blocked')}</p>
        )}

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
          {t('admin.operations.bulk.submit')}
        </Button>
      </article>

      {!!state.results.length && (
        <article className={styles.card}>
          <header className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>{t('admin.operations.result.title')}</h2>
            {!!state.batchSnapshot && (
              <p className={styles.batchSummary}>
                {t('admin.operations.result.batch', {
                  direction: state.batchSnapshot
                    ? t.unsafe(`admin.operations.direction.${state.batchSnapshot.direction}`)
                    : '',
                  reasons: (state.batchSnapshot?.reasons ?? [])
                    .map((reason) => t.unsafe(`reason.${reason}`))
                    .join(', '),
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
        <AlertDialog.Content size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>{t('admin.operations.confirm.title')}</AlertDialog.Title>
            {state.pendingOperation?.kind !== OperationBatchKind.Retry && (
              <AlertDialog.Description>
                {t('admin.operations.confirm.description', {
                  count: state.pendingOperation?.studentIds.length ?? 0,
                  direction: state.pendingOperation
                    ? t.unsafe(`admin.operations.direction.${state.pendingOperation.direction}`)
                    : '',
                  reasons: (state.pendingOperation?.reasons ?? [])
                    .map((reason) => t.unsafe(`reason.${reason}`))
                    .join(', '),
                })}
              </AlertDialog.Description>
            )}
            {state.pendingOperation?.kind === OperationBatchKind.Retry && (
              <AlertDialog.Description>
                {t('admin.operations.confirm.retry-description', {
                  count: state.pendingOperation?.studentIds.length ?? 0,
                  direction: state.pendingOperation
                    ? t.unsafe(`admin.operations.direction.${state.pendingOperation.direction}`)
                    : '',
                  reasons: (state.pendingOperation?.reasons ?? [])
                    .map((reason) => t.unsafe(`reason.${reason}`))
                    .join(', '),
                })}
              </AlertDialog.Description>
            )}
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel disabled={state.isRunning}>{t('action.cancel')}</AlertDialog.Cancel>
            <AlertDialog.Action
              onClick={functions.handleConfirm}
              disabled={state.isRunning}
              aria-busy={state.isRunning}
            >
              {state.isRunning && <Loader />}
              {state.pendingOperation?.kind !== OperationBatchKind.Retry &&
                t('admin.operations.confirm.action')}
              {state.pendingOperation?.kind === OperationBatchKind.Retry &&
                t('admin.operations.confirm.retry-action')}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/operations/')({
  loader: async (props) => {
    await Promise.all([
      props.context.queryClient
        .query(getAllStudentsStudentGetQueryOptions())
        .catch(() => undefined),
      props.context.queryClient
        .query(getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions())
        .catch(() => undefined),
    ])
  },
  component: OperationsPage,
})
