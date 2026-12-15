import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import WarningCircleBoldIcon from '~icons/ph/warning-circle-bold'

import { AlertDialog, Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { UserAvatar } from '#/routes/-components/user-avatar'
import { isNotFoundError } from '#/routes/-lib/request-error'

import { StudentResultPanel } from '../-components/student-result-panel'
import { parseStudentIdParams } from '../-lib/parse-student-id-params'

import { useStudentDeletePage } from './-hooks/use-student-delete-page'

import styles from './index.module.css'

const StudentDeleteRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/students/$studentId/delete/',
  })

  return <StudentDeletePage key={params.studentId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/students/$studentId/delete/',
)({
  params: { parse: (params) => parseStudentIdParams(params) },
  component: StudentDeleteRoute,
})

const StudentDeletePage = () => {
  const { state, queries, functions, features } = useStudentDeletePage()

  const t = useTranslate()

  const errorMessage = isNotFoundError(queries.student.error) ? t('students.not-found') : undefined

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
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('students.delete.title')}</Page.Title>
          <Page.Description>
            {!state.student && t('students.delete.description-empty')}
            {!!state.student && t('students.delete.description', { name: state.student.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.student && (
        <RequestError
          error={queries.student.error}
          fallback={t('students.profile.error')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {!!state.student && !state.isDeletedLocally && (
        <>
          <article className={styles.note}>
            <span aria-hidden="true" className={styles.noteIcon}>
              <WarningCircleBoldIcon />
            </span>
            <div className={styles.noteCopy}>
              <div className={styles.identity}>
                <UserAvatar
                  name={state.student.name}
                  avatar={state.student.avatar}
                  avatarRing={state.student.avatar_ring}
                  size="lg"
                  className={styles.avatar}
                />
                <span className={styles.name}>{state.student.name}</span>
              </div>
              <p className={styles.noteText}>{t('students.delete.note')}</p>
            </div>
          </article>

          <section className={styles.card}>
            <form className={styles.form} onSubmit={functions.handleSubmit} noValidate>
              <Field>
                <Field.Label htmlFor="student-delete-confirmation">
                  {t('students.delete.confirmation-label')}
                </Field.Label>
                <Input
                  id="student-delete-confirmation"
                  name="confirmation"
                  value={features.form.values.confirmation}
                  maxLength={200}
                  autoComplete="off"
                  placeholder={t('field.student-nickname.placeholder')}
                  aria-invalid={!!features.form.errors.confirmation}
                  aria-describedby={
                    (!!features.form.errors.confirmation && 'student-delete-error') || undefined
                  }
                  onChange={(event) =>
                    features.form.handleChange('confirmation', event.target.value)
                  }
                  onBlur={() => features.form.handleBlur('confirmation')}
                />
                {!!features.form.errors.confirmation && (
                  <Field.Error id="student-delete-error">
                    {t('students.delete.confirmation-error')}
                  </Field.Error>
                )}
              </Field>

              <div className={styles.actions}>
                <Button type="submit" disabled={!state.canConfirm}>
                  {t('students.delete.submit')}
                </Button>
              </div>
            </form>
          </section>
        </>
      )}

      {!!state.student && state.isDeletedLocally && (
        <StudentResultPanel
          title={t('students.delete.result-title')}
          description={t('students.delete.result-description')}
          details={[
            {
              label: t('role.student'),
              value: state.student.name,
            },
            {
              label: t('field.action.label'),
              value: t('students.delete.result-action-value'),
            },
          ]}
        >
          <Button nativeButton={false} render={<Link to="/admin/people/students" />}>
            {t('students.register.success.list')}
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={
              <Link
                to="/admin/people/students/$studentId"
                params={{ studentId: state.studentId }}
              />
            }
          >
            {t('navigation.profile')}
          </Button>
          <Button variant="ghost" onClick={functions.handleResetResult}>
            {t('students.delete.again')}
          </Button>
        </StudentResultPanel>
      )}

      {!!state.student && (
        <AlertDialog.Root open={state.isDialogOpen} onOpenChange={functions.handleDialogOpenChange}>
          <AlertDialog.Content>
            <AlertDialog.Header>
              <AlertDialog.Title>{t('students.delete.dialog-title')}</AlertDialog.Title>
              <AlertDialog.Description>
                {t('students.delete.dialog-description', { name: state.student.name })}
              </AlertDialog.Description>
            </AlertDialog.Header>
            <AlertDialog.Footer>
              <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
              <AlertDialog.Action data-variant="danger" onClick={functions.handleConfirmDelete}>
                {t('action.continue-locally')}
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      )}
    </Page.Root>
  )
}
