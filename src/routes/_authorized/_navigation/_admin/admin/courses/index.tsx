import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Button, InputGroup, Loader } from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import { CourseCategoryChips, CourseEmptyState, CourseRequestError, CourseRow } from './-components'
import { useCoursesPage } from './-hooks'

import styles from './index.module.css'

const CoursesPage = () => {
  const { state, functions } = useCoursesPage()

  const t = useTranslate()

  return (
    <PageLayout.Root>
      <PageLayout.Header>
        <PageLayout.Heading>
          <PageLayout.Title>{t('courses.title')}</PageLayout.Title>
        </PageLayout.Heading>
        <PageLayout.Actions>
          <Button nativeButton={false} render={<Link to="/admin/courses/create" />}>
            <span aria-hidden="true" className="i-ph:plus-bold" />
            {t('admin.learning.create')}
          </Button>
        </PageLayout.Actions>
      </PageLayout.Header>
      <div className={styles.controls}>
        <InputGroup.Root>
          <InputGroup.Addon aria-hidden="true">
            <span className="i-ph:magnifying-glass-bold" />
          </InputGroup.Addon>
          <InputGroup.Input
            type="search"
            value={state.query}
            onChange={(event) => functions.handleQueryChange(event.target.value)}
            placeholder={t('admin.courses.search.placeholder')}
            aria-label={t('admin.courses.search.label')}
            autoComplete="off"
          />
        </InputGroup.Root>
        <CourseCategoryChips
          value={state.category}
          onSelect={functions.handleCategorySelect}
          counts={state.categoryCounts}
          allCount={state.totalCount}
          shouldShowAll
        />
      </div>

      {state.isPending && <Loader grow />}
      {state.isError && !!state.errorMessage && (
        <CourseRequestError
          message={state.errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {!state.isPending && !state.isError && !state.totalCount && (
        <CourseEmptyState
          icon="i-ph:books-bold"
          title={t('admin.courses.list.empty-all')}
          description={t('admin.courses.list.empty-all-description')}
        >
          <Button nativeButton={false} render={<Link to="/admin/courses/create" />}>
            {t('admin.courses.create.action')}
          </Button>
        </CourseEmptyState>
      )}
      {!state.isPending && !state.isError && !!state.totalCount && !state.courses.length && (
        <CourseEmptyState
          icon="i-ph:magnifying-glass-bold"
          title={t('admin.courses.list.empty')}
          description={t('admin.courses.list.empty-description')}
        />
      )}
      {!state.isPending && !state.isError && !!state.courses.length && (
        <div className={styles.list}>
          {state.courses.map((course) => (
            <CourseRow key={course.id} course={course} />
          ))}
        </div>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/courses/')({
  component: CoursesPage,
})
