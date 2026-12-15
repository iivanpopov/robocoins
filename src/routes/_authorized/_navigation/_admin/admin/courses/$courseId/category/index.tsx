import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams, useSearch } from '@tanstack/react-router'
import * as v from 'valibot'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import BooksBoldIcon from '~icons/ph/books-bold'

import { Button, Field, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { CourseCategoryChips } from '../../-components/course-category-chips'
import { CourseEmptyState } from '../../-components/course-empty-state'
import { CourseForm } from '../../-components/course-form'
import { ResultPanel } from '../../-components/result-panel'
import { parseCourseIdParams } from '../../-lib/parse-course-params'

import { useCourseCategoryPage } from './-hooks/use-course-category-page'

import styles from './index.module.css'

const CourseCategorySearchSchema = v.object({
  from: v.optional(v.picklist(['categories'])),
})

const CourseCategoryRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/category/',
  })

  return <CourseCategoryPage key={params.courseId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/courses/$courseId/category/',
)({
  params: { parse: (params) => parseCourseIdParams(params) },
  validateSearch: CourseCategorySearchSchema,
  component: CourseCategoryRoute,
})

const CourseCategoryPage = () => {
  const { state, queries, functions, features } = useCourseCategoryPage()

  const t = useTranslate()

  const search = useSearch({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/category/',
  })

  const backToCategories = search.from === 'categories'

  let backButton = (
    <IconButton
      nativeButton={false}
      render={<Link to="/admin/courses/$courseId" params={{ courseId: state.courseId }} />}
      title={t('admin.courses.back-to-course')}
    >
      <ArrowLeftBoldIcon />
    </IconButton>
  )

  if (backToCategories) {
    backButton = (
      <IconButton
        nativeButton={false}
        render={<Link to="/admin/courses/categories" />}
        title={t('admin.courses.categories.back')}
      >
        <ArrowLeftBoldIcon />
      </IconButton>
    )
  }

  return (
    <Page.Root>
      <Page.Header align="end">
        {backButton}
        <Page.Heading>
          <Page.Title>{t('admin.courses.category.title')}</Page.Title>
          <Page.Description>
            <>
              {!state.course && t('admin.courses.category.description-empty')}
              {!!state.course && <>{state.course.name}</>}
            </>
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

      {!!state.course && state.selectedCategory === null && (
        <CourseForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.courses.category.action')}
          isSubmitDisabled={state.isUnchanged}
        >
          <Field>
            <Field.Label>{t('categories.label')}</Field.Label>
            <CourseCategoryChips.Root
              value={features.form.values.category}
              onSelect={(category) => features.form.handleChange('category', category)}
            >
              <CourseCategoryChips.Categories />
            </CourseCategoryChips.Root>
            {state.isUnchanged && (
              <Field.Description>{t('admin.courses.category.same')}</Field.Description>
            )}
          </Field>
        </CourseForm>
      )}

      {!!state.course && state.selectedCategory !== null && (
        <ResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.courses.category.result-description')}
          details={[
            {
              label: t('admin.courses.category.current'),
              value: t('course.category', { category: state.course.category }),
            },
            {
              label: t('admin.courses.category.proposed'),
              value: t('course.category', { category: state.selectedCategory }),
            },
          ]}
        >
          <div className={styles.actions}>
            {!backToCategories && (
              <Button
                nativeButton={false}
                render={
                  <Link to="/admin/courses/$courseId" params={{ courseId: state.courseId }} />
                }
              >
                {t('admin.courses.back-to-course')}
              </Button>
            )}
            {backToCategories && (
              <Button nativeButton={false} render={<Link to="/admin/courses/categories" />}>
                {t('admin.courses.categories.back')}
              </Button>
            )}
            <Button variant="ghost" nativeButton={false} render={<Link to="/admin/courses" />}>
              {t('admin.courses.back')}
            </Button>
          </div>
        </ResultPanel>
      )}
    </Page.Root>
  )
}
