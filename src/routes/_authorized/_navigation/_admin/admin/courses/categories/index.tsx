import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { LearningCard } from '#/routes/-components/learning-card'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { useCourseCategoriesPage } from './-hooks/use-course-categories-page'

import styles from './index.module.css'

const CourseCategoriesPage = () => {
  const { state, queries, functions } = useCourseCategoriesPage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header>
        <Page.Heading>
          <Page.Title>{t('categories.title')}</Page.Title>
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

      {!state.isPending && !state.isError && (
        <>
          <div className={styles.categories}>
            {state.summaries.map((summary) => (
              <LearningCard.Root key={summary.category} render={<details />}>
                <LearningCard.Row render={<summary />}>
                  <LearningCard.Icon category={summary.category} />
                  <LearningCard.Content>
                    <LearningCard.Title>
                      {t('course.category', { category: summary.category })}
                    </LearningCard.Title>
                  </LearningCard.Content>
                  <LearningCard.Indicator kind="expand" />
                </LearningCard.Row>
                <div className={styles.body}>
                  {!summary.courses.length && (
                    <p className={styles.empty}>{t('admin.courses.categories.empty')}</p>
                  )}
                  {!!summary.courses.length && (
                    <ul className={styles.courses}>
                      {summary.courses.map((course) => (
                        <li key={course.id} className={styles.course}>
                          <Link
                            to="/admin/courses/$courseId"
                            params={{ courseId: course.id }}
                            className={styles.courseLink}
                          >
                            <span className={styles.courseName}>{course.name}</span>
                            <span
                              aria-hidden="true"
                              className={cn('i-ph:caret-right-bold', styles.courseIndicator)}
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </LearningCard.Root>
            ))}
          </div>
        </>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/courses/categories/')({
  component: CourseCategoriesPage,
})
