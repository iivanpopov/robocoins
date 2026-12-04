import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Loader } from '#/components/ui'
import { LearningCard } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import { CourseRequestError } from '../-components'
import { useCourseCategoriesPage } from './-hooks'

import styles from './index.module.css'

const CourseCategoriesPage = () => {
  const { state, functions } = useCourseCategoriesPage()

  const t = useTranslate()

  return (
    <PageLayout.Root>
      <PageLayout.Header>
        <PageLayout.Heading>
          <PageLayout.Title>{t('categories.title')}</PageLayout.Title>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {state.isError && !!state.errorMessage && (
        <CourseRequestError
          message={state.errorMessage}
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
                          <LearningCard.Root>
                            <LearningCard.Row
                              render={
                                <Link
                                  to="/admin/courses/$courseId"
                                  params={{ courseId: course.id }}
                                />
                              }
                            >
                              <LearningCard.Content>
                                <LearningCard.Title>{course.name}</LearningCard.Title>
                              </LearningCard.Content>
                              <LearningCard.Indicator kind="navigate" />
                            </LearningCard.Row>
                          </LearningCard.Root>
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
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/courses/categories/')({
  component: CourseCategoriesPage,
})
