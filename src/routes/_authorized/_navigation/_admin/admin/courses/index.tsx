import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import BooksBoldIcon from '~icons/ph/books-bold'
import MagnifyingGlassBoldIcon from '~icons/ph/magnifying-glass-bold'
import PlusBoldIcon from '~icons/ph/plus-bold'

import { Button, InputGroup, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { CourseCategoryChips } from './-components/course-category-chips'
import { CourseEmptyState } from './-components/course-empty-state'
import { CourseRow } from './-components/course-row'
import { useCoursesPage } from './-hooks/use-courses-page'

import styles from './index.module.css'

const CoursesPage = () => {
  const { state, queries, functions } = useCoursesPage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header>
        <Page.Heading>
          <Page.Title>{t('courses.title')}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <Button nativeButton={false} render={<Link to="/admin/courses/create" />}>
            <PlusBoldIcon />
            {t('admin.learning.create')}
          </Button>
        </Page.Actions>
      </Page.Header>
      <div className={styles.controls}>
        <InputGroup.Root>
          <InputGroup.Addon aria-hidden="true">
            <MagnifyingGlassBoldIcon />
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
        <CourseCategoryChips.Root value={state.category} onSelect={functions.handleCategorySelect}>
          <CourseCategoryChips.All count={state.totalCount} />
          <CourseCategoryChips.Categories counts={state.categoryCounts} />
        </CourseCategoryChips.Root>
      </div>

      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={queries.courses.error}
          fallback={t('courses.error.load')}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {!state.isPending && !state.isError && !state.totalCount && (
        <CourseEmptyState
          icon={BooksBoldIcon}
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
          icon={MagnifyingGlassBoldIcon}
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
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/courses/')({
  component: CoursesPage,
})
