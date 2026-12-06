import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Button, IconButton } from '#/components/ui'
import { RequestError } from '#/routes/-components'
import { Page } from '#/routes/-components/page'
import { getHttpStatus } from '#/routes/-lib'

import { CourseForm, ResultPanel } from '../-components'
import { CourseCreateFields } from './-components'
import { useCreateCoursePage } from './-hooks'

import styles from './index.module.css'

const CreateCoursePage = () => {
  const { state, mutations, functions, features } = useCreateCoursePage()

  const t = useTranslate()

  const errorMessage =
    getHttpStatus(mutations.createCourse.error) === 422
      ? t('admin.courses.create.error.validation')
      : undefined

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/courses" />}
          title={t('admin.courses.back')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.courses.create.title')}</Page.Title>
        </Page.Heading>
      </Page.Header>
      {!!state.createdCourse && (
        <ResultPanel
          tone="success"
          title={t('admin.courses.create.success-title')}
          description={t('admin.courses.create.success-description', {
            course: state.createdCourse.name,
          })}
          details={[
            {
              label: t('categories.label'),
              value: t('course.category', { category: state.createdCourse.category }),
            },
          ]}
        >
          <div className={styles.actions}>
            <Button
              nativeButton={false}
              render={
                <Link to="/admin/courses/$courseId" params={{ courseId: state.createdCourse.id }} />
              }
            >
              {t('admin.courses.open')}
            </Button>
            <Button variant="ghost" onClick={functions.handleCreateAnother}>
              {t('action.create-another')}
            </Button>
          </div>
        </ResultPanel>
      )}

      {!state.createdCourse && (
        <CourseForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.courses.create.action')}
          isSubmitting={state.isSubmitting}
        >
          <CourseCreateFields form={features.form} isSubmitting={state.isSubmitting} />

          {mutations.createCourse.isError && (
            <RequestError
              error={mutations.createCourse.error}
              fallback={t('admin.courses.create.error')}
              message={errorMessage}
            />
          )}
        </CourseForm>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/courses/create/')({
  component: CreateCoursePage,
})
