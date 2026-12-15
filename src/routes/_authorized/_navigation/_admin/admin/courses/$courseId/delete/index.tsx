import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import BooksBoldIcon from '~icons/ph/books-bold'

import { AlertDialog, Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { CourseEmptyState } from '../../-components/course-empty-state'
import { CourseForm } from '../../-components/course-form'
import { ResultPanel } from '../../-components/result-panel'
import { parseCourseIdParams } from '../../-lib/parse-course-params'

import { useCourseDeletePage } from './-hooks/use-course-delete-page'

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
  const { state, queries, functions, features } = useCourseDeletePage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/courses/$courseId" params={{ courseId: state.courseId }} />}
          title={t('admin.courses.back-to-course')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.courses.delete.title')}</Page.Title>
          <Page.Description>
            {!state.course && t('admin.courses.delete.description-empty')}
            {!!state.course && t('admin.courses.delete.description', { course: state.course.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={queries.courses.error}
          fallback={t('courses.error.load')}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <CourseEmptyState
          icon={BooksBoldIcon}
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
              value={features.form.values.confirmation}
              placeholder={t('courses.name')}
              autoComplete="off"
              aria-invalid={!!features.form.errors.confirmation}
              aria-describedby={
                (!!features.form.errors.confirmation && 'course-delete-error') || undefined
              }
              onChange={(event) => features.form.handleChange('confirmation', event.target.value)}
              onBlur={() => features.form.handleBlur('confirmation')}
            />
            {!!features.form.errors.confirmation && (
              <Field.Error id="course-delete-error">
                {t('admin.courses.delete.confirm-error')}
              </Field.Error>
            )}
          </Field>
        </CourseForm>
      )}

      {!!state.course && (
        <AlertDialog.Root open={state.isDialogOpen} onOpenChange={functions.handleDialogOpenChange}>
          <AlertDialog.Content>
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
    </Page.Root>
  )
}
