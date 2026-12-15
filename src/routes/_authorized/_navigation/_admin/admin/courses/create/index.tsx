import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { Button, Field, IconButton, Input } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { CourseCategoryChips } from '../-components/course-category-chips'
import { CourseForm } from '../-components/course-form'
import { ResultPanel } from '../-components/result-panel'

import { useCreateCoursePage } from './-hooks/use-create-course-page'

import styles from './index.module.css'

const CreateCoursePage = () => {
  const { state, mutations, functions, features } = useCreateCoursePage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/courses" />}
          title={t('admin.courses.back')}
        >
          <ArrowLeftBoldIcon />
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
          <Field.Root>
            <Field.Label>{t('categories.label')}</Field.Label>
            <CourseCategoryChips.Root
              value={features.form.values.category}
              onSelect={(category) => features.form.handleChange('category', category)}
            >
              <CourseCategoryChips.Categories />
            </CourseCategoryChips.Root>
          </Field.Root>

          <Field.Root data-invalid={!!features.form.errors.name || undefined}>
            <Field.Label htmlFor="course-create-name">{t('courses.name')}</Field.Label>
            <Input
              id="course-create-name"
              placeholder={t('admin.courses.form.name-placeholder')}
              autoComplete="off"
              disabled={state.isSubmitting}
              value={features.form.values.name}
              onChange={(event) => features.form.handleChange('name', event.currentTarget.value)}
              aria-invalid={!!features.form.errors.name}
            />
            {!!features.form.errors.name && (
              <Field.Error>{t('admin.courses.form.name-error')}</Field.Error>
            )}
          </Field.Root>

          {mutations.createCourse.isError && (
            <RequestError
              error={mutations.createCourse.error}
              fallback={t('admin.courses.create.error')}
              message={
                state.isValidationError ? t('admin.courses.create.error.validation') : undefined
              }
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
