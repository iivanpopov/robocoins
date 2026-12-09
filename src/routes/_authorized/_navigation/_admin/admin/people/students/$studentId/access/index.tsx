import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import { AlertDialog, Button, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { UserAvatar } from '#/routes/-components/user-avatar'
import { getHttpStatus, isNotFoundError } from '#/routes/-lib/request-error'

import { parseStudentIdParams } from '../-lib/parse-student-id-params'
import { useStudentAccessPage } from './-hooks/use-student-access-page'

import styles from './index.module.css'

const StudentAccessRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/students/$studentId/access/',
  })

  return <StudentAccessPage key={params.studentId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/students/$studentId/access/',
)({
  params: { parse: (params) => parseStudentIdParams(params) },
  component: StudentAccessRoute,
})

const StudentAccessPage = () => {
  const { state, queries, mutations, functions, features } = useStudentAccessPage()

  const t = useTranslate()

  const studentErrorMessage = isNotFoundError(queries.student.error)
    ? t('students.not-found')
    : undefined
  const credentialsErrorStatus = getHttpStatus(queries.credentials.error)
  let credentialsErrorMessage: string | undefined
  if (credentialsErrorStatus === 403) credentialsErrorMessage = t('students.access.code.forbidden')
  if (credentialsErrorStatus === 404) credentialsErrorMessage = t('students.not-found')
  const resetErrorStatus = getHttpStatus(mutations.reset.error)
  let resetErrorMessage: string | undefined
  if (resetErrorStatus === 403) resetErrorMessage = t('students.access.code.reset-forbidden')
  if (resetErrorStatus === 404) resetErrorMessage = t('students.not-found')

  return (
    <Page.Root>
      <Page.Header>
        <IconButton
          nativeButton={false}
          render={
            <Link to="/admin/people/students/$studentId" params={{ studentId: state.studentId }} />
          }
          title={t('navigation.profile')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('students.access.title')}</Page.Title>
          <Page.Description>
            {!state.student && t('students.access.description-empty')}
            {!!state.student && t('students.access.description', { name: state.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.student && (
        <RequestError
          error={queries.student.error}
          fallback={t('students.profile.error')}
          message={studentErrorMessage}
          onRetry={functions.handleRetryStudent}
          isRetrying={state.isFetching}
        />
      )}

      {!!state.student && (
        <>
          <article className={styles.identity}>
            <UserAvatar
              name={state.student.name}
              avatar={state.student.avatar}
              avatarRing={state.student.avatar_ring}
              size="lg"
              className={styles.avatar}
            />
            <div className={styles.identityCopy}>
              <span className={styles.name}>{state.student.name}</span>
              <span className={styles.hint}>{t('students.access.code.note')}</span>
            </div>
          </article>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>{t('access.code.label')}</h2>

            {state.isCredentialsPending && <Loader grow />}
            {!state.isCredentialsPending && state.isCredentialsError && (
              <RequestError
                error={queries.credentials.error}
                fallback={t('students.access.code.error')}
                message={credentialsErrorMessage}
                onRetry={functions.handleRetryCredentials}
                isRetrying={state.isCredentialsFetching}
              />
            )}

            {!state.isCredentialsPending && !state.isCredentialsError && !!state.code && (
              <>
                <output className={styles.code} aria-label={t('access.code.label')}>
                  {state.code}
                </output>
                <div className={styles.actions}>
                  <Button
                    variant="contain"
                    onClick={features.clipboard.functions.handleCopy}
                    disabled={mutations.reset.isPending}
                  >
                    {features.clipboard.state.isCopied && (
                      <span aria-hidden="true" className="i-ph:check-bold" />
                    )}
                    {!features.clipboard.state.isCopied && (
                      <span aria-hidden="true" className="i-ph:copy-bold" />
                    )}
                    {t('students.register.success.copy')}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={functions.handleOpenResetDialog}
                    disabled={mutations.reset.isPending}
                    aria-busy={mutations.reset.isPending}
                  >
                    {mutations.reset.isPending && <Loader />}
                    {t('access.code.reset')}
                  </Button>
                </div>
                <p
                  role="status"
                  aria-live="polite"
                  className={styles.copyStatus}
                  data-tone={(features.clipboard.state.isCopyError && 'error') || undefined}
                >
                  {features.clipboard.state.isCopied && t('access.code.copied')}
                  {features.clipboard.state.isCopyError &&
                    t('students.register.success.copy-error')}
                </p>
              </>
            )}

            {mutations.reset.isError && (
              <RequestError
                error={mutations.reset.error}
                fallback={t('students.access.code.reset-error')}
                message={resetErrorMessage}
                onRetry={functions.handleRetryReset}
                isRetrying={mutations.reset.isPending}
              />
            )}
          </section>

          <AlertDialog.Root
            open={state.isResetDialogOpen}
            onOpenChange={functions.handleResetDialogOpenChange}
          >
            <AlertDialog.Content>
              <AlertDialog.Header>
                <AlertDialog.Title>{t('access.code.reset-confirm-title')}</AlertDialog.Title>
                <AlertDialog.Description>
                  {t('students.access.code.reset-confirm-description', { name: state.name })}
                </AlertDialog.Description>
              </AlertDialog.Header>
              <AlertDialog.Footer>
                <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
                <AlertDialog.Action
                  onClick={functions.handleConfirmReset}
                  disabled={mutations.reset.isPending}
                >
                  {t('access.code.reset')}
                </AlertDialog.Action>
              </AlertDialog.Footer>
            </AlertDialog.Content>
          </AlertDialog.Root>
        </>
      )}
    </Page.Root>
  )
}
