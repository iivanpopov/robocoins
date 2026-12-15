import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import BooksBoldIcon from '~icons/ph/books-bold'

import { Button, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { CourseEmptyState } from '../-components/course-empty-state'
import { CourseGroupRow } from '../-components/course-group-row'
import { parseCourseIdParams } from '../-lib/parse-course-params'

import { useCourseDetailsPage } from './-hooks/use-course-details-page'

import styles from './index.module.css'

const CourseDetailsPage = () => {
  const { state, queries, functions } = useCourseDetailsPage()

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
          <Page.Title>
            {!state.course && t('courses.label')}
            {!!state.course && state.course.name}
          </Page.Title>
          {!!state.course && (
            <Page.Description>
              {t('course.category', { category: state.course.category })}
            </Page.Description>
          )}
        </Page.Heading>
      </Page.Header>
      {state.isCoursesPending && <Loader grow />}
      {state.isCoursesError && (
        <RequestError
          error={queries.courses.error}
          fallback={t('courses.error.load')}
          onRetry={functions.handleRetryCourses}
          isRetrying={state.isCoursesFetching}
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

      {!!state.course && (
        <>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('groups.title')}</h2>
            {state.isGroupsPending && <Loader />}
            {state.isGroupsError && (
              <RequestError
                error={queries.groups.error}
                fallback={t('admin.courses.error.groups')}
                onRetry={functions.handleRetryGroups}
                isRetrying={state.isGroupsFetching}
              />
            )}
            {!state.isGroupsPending && !state.isGroupsError && !state.groups.length && (
              <p className={styles.empty}>{t('admin.courses.detail.groups-empty')}</p>
            )}
            {!!state.groups.length && (
              <div className={styles.groups}>
                {state.groups.map((group) => (
                  <CourseGroupRow key={group.id} group={group} category={state.course?.category} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/courses/$courseId/')({
  params: { parse: (params) => parseCourseIdParams(params) },
  component: CourseDetailsPage,
})
