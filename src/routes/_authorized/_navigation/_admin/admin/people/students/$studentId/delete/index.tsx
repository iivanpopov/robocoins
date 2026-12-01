import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Field,
  FieldError,
  FieldLabel,
  IconButton,
  Input,
  Loader,
} from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'
import { UserAvatar } from '#/routes/-components/user-avatar'

import { StudentRequestError, StudentResultPanel } from '../-components'
import { parseStudentIdParams } from '../-utils'
import { useStudentDeletePage } from './-hooks'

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
  const { state, functions, features } = useStudentDeletePage()

  const t = useTranslate()

  return (
    <PageLayout.Root bottomSpace>
      <PageLayout.Header>
        <IconButton
          nativeButton={false}
          render={
            <Link to="/admin/people/students/$studentId" params={{ studentId: state.studentId }} />
          }
          title={t('navigation.profile')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('students.delete.title')}</PageLayout.Title>
          <PageLayout.Description>
            {!state.student && t('students.delete.description-empty')}
            {!!state.student && t('students.delete.description', { name: state.student.name })}
          </PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.student && (
        <StudentRequestError
          status={state.errorStatus}
          message={t('students.profile.error')}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {!!state.student && !state.isDeletedLocally && (
        <>
          <article className={styles.note}>
            <span aria-hidden="true" className={styles['note-icon']}>
              <span className="i-ph:warning-circle-bold" />
            </span>
            <div className={styles['note-copy']}>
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
              <p className={styles['note-text']}>{t('students.delete.note')}</p>
            </div>
          </article>

          <section className={styles.card}>
            <form className={styles.form} onSubmit={functions.handleSubmit} noValidate>
              <Field>
                <FieldLabel htmlFor="student-delete-confirmation">
                  {t('students.delete.confirmation-label')}
                </FieldLabel>
                <Input
                  id="student-delete-confirmation"
                  name="confirmation"
                  value={features.confirmationField.value}
                  maxLength={200}
                  autoComplete="off"
                  placeholder={t('field.student-nickname.placeholder')}
                  aria-invalid={!!features.confirmationField.error}
                  aria-describedby={
                    features.confirmationField.error ? 'student-delete-error' : undefined
                  }
                  onChange={(event) => features.confirmationField.handleChange(event.target.value)}
                  onBlur={features.confirmationField.handleBlur}
                />
                {!!features.confirmationField.error && (
                  <FieldError id="student-delete-error">
                    {t('students.delete.confirmation-error')}
                  </FieldError>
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
        <AlertDialog open={state.isDialogOpen} onOpenChange={functions.handleDialogOpenChange}>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>{t('students.delete.dialog-title')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('students.delete.dialog-description', { name: state.student.name })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('action.cancel')}</AlertDialogCancel>
              <AlertDialogAction data-variant="danger" onClick={functions.handleConfirmDelete}>
                {t('action.continue-locally')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </PageLayout.Root>
  )
}
