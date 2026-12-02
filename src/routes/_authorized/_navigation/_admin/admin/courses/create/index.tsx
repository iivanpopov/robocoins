import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Button, IconButton } from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import { CourseForm, CourseRequestError, ResultPanel } from '../-components'
import { CourseCreateFields } from './-components'
import { useCreateCoursePage } from './-hooks'

import styles from './index.module.css'

const CreateCoursePage = () => {
  const { state, functions, features } = useCreateCoursePage()

  const t = useTranslate()

  return (
    <PageLayout.Root>
      <PageLayout.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/courses" />}
          title={t('admin.courses.back')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.courses.create.title')}</PageLayout.Title>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.createdCourse && (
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

          {state.errorKey && <CourseRequestError messageKey={state.errorKey} />}
          <features.form.AppForm>
            <features.form.ValidationSummary />
          </features.form.AppForm>
        </CourseForm>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/courses/create/')({
  component: CreateCoursePage,
})
