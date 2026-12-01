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

import { CourseEmptyState, CourseForm, CourseRequestError, ResultPanel } from '../../-components'
import { parseCourseIdParams } from '../../-utils'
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
            {state.course && t('admin.courses.delete.description', { course: state.course.name })}
          </PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {state.isError && state.errorKey && (
        <CourseRequestError
          messageKey={state.errorKey}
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

      {state.course && !state.isDeletedLocally && (
        <CourseForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.courses.delete.action')}
          submitClassName={styles.danger}
        >
          <Field>
            <FieldLabel htmlFor="course-delete-confirmation">
              {t('admin.courses.delete.confirm-label')}
            </FieldLabel>
            <Input
              id="course-delete-confirmation"
              name="confirmation"
              value={features.confirmationField.value}
              placeholder={t('courses.name')}
              autoComplete="off"
              aria-invalid={!!features.confirmationField.error}
              aria-describedby={
                features.confirmationField.error ? 'course-delete-error' : undefined
              }
              onChange={(event) => features.confirmationField.handleChange(event.target.value)}
              onBlur={features.confirmationField.handleBlur}
            />
            {features.confirmationField.error && (
              <FieldError id="course-delete-error">
                {t('admin.courses.delete.confirm-error')}
              </FieldError>
            )}
          </Field>
        </CourseForm>
      )}

      {state.course && (
        <AlertDialog open={state.isDialogOpen} onOpenChange={functions.handleDialogOpenChange}>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>{t('action.delete.confirm-title')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('admin.courses.delete.dialog-description', { course: state.course.name })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('action.cancel')}</AlertDialogCancel>
              <AlertDialogAction data-variant="danger" onClick={functions.handleConfirmDelete}>
                {t('action.confirm')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {state.course && state.isDeletedLocally && (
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
