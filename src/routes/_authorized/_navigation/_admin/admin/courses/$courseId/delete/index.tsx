import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import { AlertDialog, Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import { CourseEmptyState, CourseForm, CourseRequestError, ResultPanel } from '../../-components'
import { parseCourseIdParams } from '../../-lib'
import { useCourseDeletePage } from './-hooks'

import styles from './index.module.css'

const CourseDeleteRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/delete/',
  })

  return <CourseDeletePage key={params.courseId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/courses/$courseId/delete/',
)({
  params: { parse: (params) => parseCourseIdParams(params) },
  component: CourseDeleteRoute,
})

const CourseDeletePage = () => {
  const { state, functions, features } = useCourseDeletePage()

  const t = useTranslate()

  return (
    <PageLayout.Root>
      <PageLayout.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/courses/$courseId" params={{ courseId: state.courseId }} />}
          title={t('admin.courses.back-to-course')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.courses.delete.title')}</PageLayout.Title>
          <PageLayout.Description>
            {!state.course && t('admin.courses.delete.description-empty')}
            {!!state.course && t('admin.courses.delete.description', { course: state.course.name })}
          </PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {state.isError && !!state.errorMessage && (
        <CourseRequestError
          message={state.errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <CourseEmptyState
          icon="i-ph:books-bold"
          title={t('admin.courses.not-found.title')}
          description={t('admin.courses.not-found.description')}
        >
          <Button nativeButton={false} render={<Link to="/admin/courses" />}>
            {t('admin.courses.back')}
          </Button>
        </CourseEmptyState>
      )}

      {!!state.course && !state.isDeletedLocally && (
        <CourseForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.courses.delete.action')}
          submitClassName={styles.danger}
        >
          <Field>
            <Field.Label htmlFor="course-delete-confirmation">
              {t('admin.courses.delete.confirm-label')}
            </Field.Label>
            <Input
              id="course-delete-confirmation"
              name="confirmation"
              value={features.confirmationField.value}
              placeholder={t('courses.name')}
              autoComplete="off"
              aria-invalid={!!features.confirmationField.error}
              aria-describedby={
                (!!features.confirmationField.error && 'course-delete-error') || undefined
              }
              onChange={(event) => features.confirmationField.handleChange(event.target.value)}
              onBlur={features.confirmationField.handleBlur}
            />
            {!!features.confirmationField.error && (
              <Field.Error id="course-delete-error">
                {t('admin.courses.delete.confirm-error')}
              </Field.Error>
            )}
          </Field>
        </CourseForm>
      )}

      {!!state.course && (
        <AlertDialog.Root open={state.isDialogOpen} onOpenChange={functions.handleDialogOpenChange}>
          <AlertDialog.Content size="sm">
            <AlertDialog.Header>
              <AlertDialog.Title>{t('action.delete.confirm-title')}</AlertDialog.Title>
              <AlertDialog.Description>
                {t('admin.courses.delete.dialog-description', { course: state.course.name })}
              </AlertDialog.Description>
            </AlertDialog.Header>
            <AlertDialog.Footer>
              <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
              <AlertDialog.Action data-variant="danger" onClick={functions.handleConfirmDelete}>
                {t('action.confirm')}
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      )}

      {!!state.course && state.isDeletedLocally && (
        <ResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.courses.delete.result-description')}
          details={[
            {
              label: t('courses.label'),
              value: state.course.name,
            },
          ]}
        >
          <div className={styles.actions}>
            <Button
              nativeButton={false}
              render={<Link to="/admin/courses/$courseId" params={{ courseId: state.courseId }} />}
            >
              {t('admin.courses.back-to-course')}
            </Button>
            <Button variant="ghost" nativeButton={false} render={<Link to="/admin/courses" />}>
              {t('admin.courses.back')}
            </Button>
          </div>
        </ResultPanel>
      )}
    </PageLayout.Root>
  )
}
