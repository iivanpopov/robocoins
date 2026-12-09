import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { getStudentLongestStreakStudentStudentIdLongestStreakGetQueryOptions } from '#/api/hooks/useGetStudentLongestStreakStudentStudentIdLongestStreakGet'
import { getStudentStreakStudentStudentIdStreakGetQueryOptions } from '#/api/hooks/useGetStudentStreakStudentStudentIdStreakGet'
import { AlertDialog, Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { queryClient } from '#/routes/-lib/query'
import { getHttpStatus, isNotFoundError } from '#/routes/-lib/request-error'

import { useStudentStreakPage } from './-hooks/use-student-streak-page'
import { StudentIdParamsSchema } from './-schemas/schemas'

import styles from './index.module.css'

const StudentStreakRoute = () => {
  const params = Route.useParams()

  return <StudentStreakPage key={params.studentId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/students/$studentId/streak/',
)({
  params: {
    parse: (params) => {
      const result = v.safeParse(StudentIdParamsSchema, params)
      if (!result.success) throw notFound()
      return result.output
    },
  },
  loader: async (props) => {
    await Promise.all([
      queryClient
        .query({
          ...getStudentStreakStudentStudentIdStreakGetQueryOptions({
            path: { student_id: props.params.studentId },
          }),
          retry: false,
        })
        .catch((error: unknown) => {
          if (!isNotFoundError(error)) throw error
        }),
      queryClient.query({
        ...getStudentLongestStreakStudentStudentIdLongestStreakGetQueryOptions({
          path: { student_id: props.params.studentId },
        }),
        retry: false,
      }),
    ])
  },
  component: StudentStreakRoute,
})

const StudentStreakPage = () => {
  const { state, mutations, functions, features } = useStudentStreakPage()

  const t = useTranslate()

  const actionErrorStatus = getHttpStatus(state.actionError)
  let actionErrorMessage: string | undefined
  if (actionErrorStatus === 403) actionErrorMessage = t('admin.streak.error.forbidden')
  if (actionErrorStatus === 404) actionErrorMessage = t('admin.streak.error.not-found')
  if (actionErrorStatus === 422) actionErrorMessage = t('admin.streak.error.validation')

  return (
    <Page.Root className={styles.page}>
      <Page.Header>
        <IconButton
          nativeButton={false}
          render={
            <Link to="/admin/people/students/$studentId" params={{ studentId: state.studentId }} />
          }
          title={t('admin.streak.back')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.streak.title')}</Page.Title>
          <Page.Description className={styles.description}>
            {t('admin.streak.description')}
          </Page.Description>
        </Page.Heading>
      </Page.Header>

      {state.isPending && <Loader grow />}

      {!state.isPending && (
        <>
          <article className={styles.summary}>
            <div className={styles.metrics}>
              <div className={styles.metric}>
                <span className={styles.metricHeading}>
                  <span aria-hidden="true" className={cn('i-ph:flame-bold', styles.metricIcon)} />
                  <span className={styles.metricLabel}>{t('admin.streak.current.title')}</span>
                </span>
                <span className={styles.metricValue}>
                  {state.isCurrentMissing && t('admin.streak.current.none-value')}
                  {!state.isCurrentMissing &&
                    !!state.currentStreak &&
                    t('admin.streak.days', { count: state.currentStreak.days })}
                </span>
                <span className={styles.metricMeta}>
                  {state.isActive && t('admin.streak.current.active')}
                  {!!state.currentStreak && !state.isActive && t('admin.streak.current.ended')}
                  {state.isCurrentMissing && t('admin.streak.current.none')}
                </span>
              </div>

              <div className={styles.metric}>
                <span className={styles.metricHeading}>
                  <span aria-hidden="true" className={cn('i-ph:trophy-bold', styles.metricIcon)} />
                  <span className={styles.metricLabel}>{t('admin.streak.longest.title')}</span>
                </span>
                <span className={styles.metricValue}>
                  {t('admin.streak.days', { count: state.longestDays })}
                </span>
                <span className={styles.metricMeta}>{t('admin.streak.longest.hint')}</span>
              </div>
            </div>

            {!!state.currentStreak && (
              <dl className={styles.dates}>
                {!!state.currentStreak.start_date && (
                  <div className={styles.date}>
                    <dt>{t('admin.streak.started-label')}</dt>
                    <dd>
                      {t('admin.streak.date', {
                        date: new Date(state.currentStreak.start_date),
                      })}
                    </dd>
                  </div>
                )}
                {!!state.currentStreak.end_date && (
                  <div className={styles.date}>
                    <dt>{t('admin.streak.finished-label')}</dt>
                    <dd>
                      {t('admin.streak.date', {
                        date: new Date(state.currentStreak.end_date),
                      })}
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </article>

          <section className={styles.manage}>
            <div className={styles.manageHeading}>
              <h2 className={styles.manageTitle}>{t('admin.streak.actions.title')}</h2>
              <p className={styles.manageDescription}>{t('admin.streak.actions.description')}</p>
            </div>

            <div className={styles.actions}>
              <Button
                type="button"
                onClick={functions.handleStart}
                disabled={state.isActive || state.isBusy}
                aria-busy={mutations.start.isPending}
              >
                {mutations.start.isPending && <Loader />}
                {!mutations.start.isPending && (
                  <span aria-hidden="true" className="i-ph:play-bold" />
                )}
                {t('admin.streak.actions.start')}
              </Button>

              <Button
                type="button"
                data-variant="danger"
                onClick={functions.handleOpenEnd}
                disabled={!state.isActive || state.isBusy}
                aria-busy={mutations.end.isPending}
              >
                {mutations.end.isPending && <Loader />}
                {!mutations.end.isPending && <span aria-hidden="true" className="i-ph:stop-bold" />}
                {t('admin.streak.actions.end')}
              </Button>
            </div>

            {state.isActive && (
              <p className={styles.note}>{t('admin.streak.actions.active-note')}</p>
            )}
            {!state.isActive && (
              <p className={styles.note}>{t('admin.streak.actions.inactive-note')}</p>
            )}

            {state.result === 'started' && (
              <p className={styles.result} role="status" aria-live="polite">
                {t('admin.streak.result.started')}
              </p>
            )}
            {state.result === 'ended' && (
              <p className={styles.result} role="status" aria-live="polite">
                {t('admin.streak.result.ended')}
              </p>
            )}
            {state.result === 'updated' && (
              <p className={styles.result} role="status" aria-live="polite">
                {t('admin.streak.result.updated')}
              </p>
            )}

            {!!state.actionError && (
              <RequestError
                error={state.actionError}
                fallback={t('admin.streak.error.action')}
                message={actionErrorMessage}
              />
            )}

            <form className={styles.form} noValidate onSubmit={functions.handleUpdateSubmit}>
              <Field>
                <Field.Label htmlFor="streak-days">{t('admin.streak.update.label')}</Field.Label>
                <Input
                  id="streak-days"
                  name="days"
                  inputMode="numeric"
                  autoComplete="off"
                  value={features.form.values.days}
                  disabled={!state.isActive || state.isBusy}
                  aria-invalid={!!features.form.errors.days}
                  aria-describedby="streak-days-description streak-days-error"
                  onChange={(event) => features.form.handleChange('days', event.target.value)}
                  onBlur={() => features.form.handleBlur('days')}
                />
                <Field.Description id="streak-days-description">
                  {state.isActive && t('admin.streak.validation.days')}
                  {!state.isActive && t('admin.streak.update.unavailable')}
                </Field.Description>
                {!!features.form.errors.days && (
                  <Field.Error id="streak-days-error">
                    {t('admin.streak.validation.days')}
                  </Field.Error>
                )}
              </Field>

              <Button
                type="submit"
                disabled={!state.isActive || state.isBusy || state.isFormSubmitting}
                aria-busy={mutations.update.isPending}
              >
                {mutations.update.isPending && <Loader />}
                {t('admin.streak.update.submit')}
              </Button>
            </form>
          </section>
        </>
      )}

      <AlertDialog.Root open={state.isEndOpen} onOpenChange={functions.handleEndOpenChange}>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t('admin.streak.end.confirm.title')}</AlertDialog.Title>
            <AlertDialog.Description>
              {t('admin.streak.end.confirm.description')}
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
            <AlertDialog.Action
              data-variant="danger"
              onClick={functions.handleConfirmEnd}
              disabled={!state.isActive || state.isBusy}
            >
              {t('action.finish.title')}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </Page.Root>
  )
}
