import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import BooksBoldIcon from '~icons/ph/books-bold'

import { Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { CourseEmptyState } from '../../-components/course-empty-state'
import { CourseForm } from '../../-components/course-form'
import { ResultPanel } from '../../-components/result-panel'
import { parseCourseIdParams } from '../../-lib/parse-course-params'

import { useCourseRenamePage } from './-hooks/use-course-rename-page'

import styles from './index.module.css'

const CourseRenameRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/rename/',
  })

  return <CourseRenamePage key={params.courseId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/courses/$courseId/rename/',
)({
  params: { parse: (params) => parseCourseIdParams(params) },
  component: CourseRenameRoute,
})

const CourseRenamePage = () => {
  const { state, queries, functions, features } = useCourseRenamePage()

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
          <Page.Title>{t('admin.courses.rename.title')}</Page.Title>
          <Page.Description>
            {!state.course && t('admin.courses.rename.description-empty')}
            {!!state.course && t('admin.courses.rename.description', { course: state.course.name })}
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

      {!!state.course && !state.renamedName && (
        <CourseForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('action.rename')}
          isSubmitDisabled={state.isUnchanged}
        >
          <Field>
            <Field.Label htmlFor="course-rename-name">{t('courses.name')}</Field.Label>
            <Input
              id="course-rename-name"
              name="name"
              value={features.form.values.name}
              placeholder={t('admin.courses.form.name-placeholder')}
              autoComplete="off"
              aria-invalid={!!features.form.errors.name}
              onChange={(event) => features.form.handleChange('name', event.target.value)}
              onBlur={() => features.form.handleBlur('name')}
            />
            {!!features.form.errors.name && (
              <Field.Error>{t('admin.courses.form.name-error')}</Field.Error>
            )}
            {state.isUnchanged && (
              <Field.Description>{t('validation.name-unchanged')}</Field.Description>
            )}
          </Field>
        </CourseForm>
      )}

      {!!state.course && !!state.renamedName && (
        <ResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.courses.rename.result-description')}
          details={[
            {
              label: t('field.current-name'),
              value: state.course.name,
            },
            {
              label: t('field.proposed-name'),
              value: state.renamedName,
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
