import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { getAllStudentsStudentGetQueryOptions } from '#/api/hooks/useGetAllStudentsStudentGet'
import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { Button, Field, IconButton, Input, Loader, Select } from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import {
  AMOUNT_INPUT_MAX_LENGTH,
  EXPLANATION_MAX_LENGTH,
  TARIFF_INPUT_MAX_LENGTH,
} from '../-constants'
import { ApiErrorNotice } from '../../-components'
import { LocalDraftNotice } from './-components'
import { useLocalSettingsPage } from './-hooks'

import styles from './index.module.css'

const LocalSettingsPage = () => {
  const { state, functions, features } = useLocalSettingsPage()

  const t = useTranslate()

  return (
    <PageLayout.Root className={styles.page}>
      <PageLayout.Header position="center">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/operations" />}
          title={t('admin.operations.back-to-list')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading className={styles.heading}>
          <PageLayout.Title>{t('admin.operations.settings.title')}</PageLayout.Title>
          <PageLayout.Description>
            {t('admin.operations.settings.description')}
          </PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>

      <article className={styles.card}>
        <header className={styles['card-header']}>
          <h2 className={styles['card-title']}>
            {t('admin.operations.settings.correction.title')}
          </h2>
          <p className={styles['card-description']}>
            {t('admin.operations.settings.correction.description')}
          </p>
        </header>

        {state.studentsIsPending && <Loader grow />}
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
          <form className={styles.form} onSubmit={functions.handleCorrectionSubmit} noValidate>
            {!state.students.length && (
              <p className={styles.empty}>{t('admin.operations.settings.correction.empty')}</p>
            )}

            <Field.Root
              data-invalid={Boolean(features.correctionForm.errors.studentId) || undefined}
            >
              <Field.Label htmlFor="operations-correction-student">{t('role.student')}</Field.Label>
              <Select.Root
                id="operations-correction-student"
                value={features.correctionForm.values.studentId}
                onValueChange={(value) =>
                  features.correctionForm.setValue('studentId', value ?? '')
                }
                disabled={!state.students.length}
                items={state.studentItems}
              >
                <Select.Trigger>
                  <Select.Value
                    placeholder={t('admin.operations.settings.correction.student-placeholder')}
                  />
                </Select.Trigger>
                <Select.Content>
                  {state.studentItems.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                      {item.label}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
              {!!state.selectedStudent && (
                <Field.Description>
                  {t('admin.operations.settings.correction.current-balance', {
                    count: state.selectedStudent.balance,
                  })}
                </Field.Description>
              )}
              {features.correctionForm.errors.studentId && (
                <Field.Error>{t('admin.operations.settings.correction.student-error')}</Field.Error>
              )}
            </Field.Root>

            <Field.Root data-invalid={Boolean(features.correctionForm.errors.amount) || undefined}>
              <Field.Label htmlFor="operations-correction-amount">
                {t('admin.operations.settings.correction.amount')}
              </Field.Label>
              <Input
                id="operations-correction-amount"
                inputMode="decimal"
                maxLength={AMOUNT_INPUT_MAX_LENGTH}
                placeholder={t('admin.operations.settings.correction.amount-placeholder')}
                value={features.correctionForm.values.amount}
                onChange={(event) =>
                  features.correctionForm.setValue('amount', event.currentTarget.value)
                }
                aria-invalid={Boolean(features.correctionForm.errors.amount)}
              />
              {features.correctionForm.errors.amount && (
                <Field.Error>{t('admin.operations.settings.correction.amount-error')}</Field.Error>
              )}
            </Field.Root>

            <Field.Root
              data-invalid={Boolean(features.correctionForm.errors.explanation) || undefined}
            >
              <Field.Label htmlFor="operations-correction-explanation">
                {t('admin.operations.settings.correction.explanation')}
              </Field.Label>
              <textarea
                id="operations-correction-explanation"
                className={styles.textarea}
                maxLength={EXPLANATION_MAX_LENGTH}
                rows={4}
                placeholder={t('admin.operations.settings.correction.explanation-placeholder')}
                value={features.correctionForm.values.explanation}
                onChange={(event) =>
                  features.correctionForm.setValue('explanation', event.currentTarget.value)
                }
                aria-invalid={Boolean(features.correctionForm.errors.explanation)}
              />
              <Field.Description>
                {t('admin.operations.settings.correction.explanation-hint', {
                  count: EXPLANATION_MAX_LENGTH,
                })}
              </Field.Description>
              {features.correctionForm.errors.explanation && (
                <Field.Error>
                  {t('admin.operations.settings.correction.explanation-error')}
                </Field.Error>
              )}
            </Field.Root>
            <div className={styles.actions}>
              <Button type="submit" disabled={!state.students.length}>
                {t('admin.operations.settings.correction.submit')}
              </Button>
              <Button type="button" variant="ghost" onClick={functions.handleCorrectionReset}>
                {t('admin.operations.settings.reset')}
              </Button>
            </div>
          </form>
        )}

        {!!state.correctionDraft && (
          <LocalDraftNotice
            title={t('admin.operations.settings.correction.result.title')}
            description={t('admin.operations.settings.correction.result.description')}
          >
            <dl className={styles.draft}>
              <div className={styles['draft-row']}>
                <dt>{t('role.student')}</dt>
                <dd>{state.correctionDraft.studentName}</dd>
              </div>
              <div className={styles['draft-row']}>
                <dt>{t('admin.operations.settings.correction.amount')}</dt>
                <dd>{t('coins.unit', { count: state.correctionDraft.amount })}</dd>
              </div>
              <div className={styles['draft-row']}>
                <dt>{t('admin.operations.settings.correction.explanation')}</dt>
                <dd>{state.correctionDraft.explanation}</dd>
              </div>
            </dl>
          </LocalDraftNotice>
        )}
      </article>

      <article className={styles.card}>
        <header className={styles['card-header']}>
          <h2 className={styles['card-title']}>{t('admin.operations.settings.tariffs.title')}</h2>
          <p className={styles['card-description']}>
            {t('admin.operations.settings.tariffs.description')}
          </p>
        </header>

        {state.reasonsIsPending && <Loader grow />}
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
            {!state.reasons.length && (
              <p className={styles.empty}>{t('admin.operations.settings.tariffs.empty')}</p>
            )}
            {!!state.reasons.length && (
              <form className={styles.form} onSubmit={functions.handleTariffSubmit} noValidate>
                <div className={styles.reasons}>
                  {state.reasons.map((reason) => {
                    const isInvalidTariff = state.invalidTariffReasonKeys.includes(reason.reason)
                    const errorId = `tariff-${encodeURIComponent(reason.reason)}-error`

                    return (
                      <div key={reason.reason} className={styles.reason}>
                        <div className={styles['reason-copy']}>
                          <span className={styles['reason-name']}>
                            {t.unsafe(`reason.${reason.reason}`)}
                          </span>
                          <span className={styles['reason-type']}>
                            {t.unsafe(`admin.operations.direction.${reason.type}`)}
                          </span>
                        </div>
                        <div className={styles['reason-field']}>
                          <Input
                            value={features.tariffForm.values.tariffs[reason.reason] ?? ''}
                            inputMode="decimal"
                            maxLength={TARIFF_INPUT_MAX_LENGTH}
                            placeholder={t('admin.operations.settings.tariffs.placeholder')}
                            aria-label={t('admin.operations.settings.tariffs.input-label', {
                              reason: t.unsafe(`reason.${reason.reason}`),
                            })}
                            aria-invalid={isInvalidTariff}
                            aria-describedby={(isInvalidTariff && errorId) || undefined}
                            onChange={(event) =>
                              features.tariffForm.setValue('tariffs', {
                                ...features.tariffForm.values.tariffs,
                                [reason.reason]: event.target.value,
                              })
                            }
                          />
                          {isInvalidTariff && (
                            <p id={errorId} className={styles.validation}>
                              {t('admin.operations.settings.tariffs.validation')}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {!!state.configuredTariffCount && (
                  <p className={styles.note}>
                    {t('admin.operations.settings.tariffs.configured', {
                      count: state.configuredTariffCount,
                    })}
                  </p>
                )}

                <div className={styles.actions}>
                  <Button type="submit" disabled={!state.configuredTariffCount}>
                    {t('admin.operations.settings.tariffs.submit')}
                  </Button>
                  <Button type="button" variant="ghost" onClick={functions.handleTariffReset}>
                    {t('admin.operations.settings.reset')}
                  </Button>
                </div>
              </form>
            )}
            <p className={styles.note}>{t('admin.operations.settings.tariffs.note')}</p>
          </>
        )}

        {!!state.tariffDraft && (
          <LocalDraftNotice
            title={t('admin.operations.settings.tariffs.result.title')}
            description={t('admin.operations.settings.tariffs.result.description', {
              count: state.tariffDraft.reasonCount,
            })}
          />
        )}
      </article>
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/operations/settings/')({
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
  component: LocalSettingsPage,
})
