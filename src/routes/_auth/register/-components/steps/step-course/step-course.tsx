import { useTranslate } from '@kanjou/react'

import { Button, Drawer, DrawerContent, Loader, Typography } from '#/components/ui'
import { LearningCard } from '#/routes/-components'
import { WEEKDAY_TRANSLATION_KEYS } from '#/routes/-constants'
import { parseGroupSchedule } from '#/routes/-utils'
import { AuthLayout } from '#/routes/_auth/-components'

import { RegisterStepHeader } from '../../register-step-header'
import { StepGroup } from '../step-group'
import { useStepCourse } from './hooks'

import styles from './step-course.module.css'

export const StepCourse = () => {
  const { state, queries, functions } = useStepCourse()

  const t = useTranslate()
  const schedule = parseGroupSchedule(state.selectedGroup?.name ?? '')

  return (
    <AuthLayout.Root>
      <AuthLayout.Top>
        <RegisterStepHeader
          step={3}
          title={t('step.course.title')}
          description={t('step.course.description')}
          backSearch={state.previousSearch}
        />
        {state.total > 1 && (
          <div className={styles.progress}>
            <Typography variant="subtitle">
              {t('course.category', { category: state.category ?? '' })}
            </Typography>
            <Typography variant="caption">
              {t('step.direction.progress', { current: state.index + 1, total: state.total })}
            </Typography>
          </div>
        )}
        <div className={styles.courses}>
          {queries.courses.isPending && <Loader />}
          {queries.courses.isError && (
            <AuthLayout.Error
              onRetry={functions.handleRetryCourses}
              isRetrying={queries.courses.isFetching}
            >
              {t('error.description')}
            </AuthLayout.Error>
          )}
          {queries.courses.isSuccess && !state.courses.length && (
            <Typography variant="caption">{t('step.selection.empty')}</Typography>
          )}
          {state.courses.map((course) => (
            <LearningCard.Root key={course.id} size="lg" selection="check">
              <LearningCard.Row
                render={
                  <button
                    type="button"
                    aria-pressed={state.selectedCourseId === course.id}
                    onClick={() => functions.handleSelectCourse(course.id)}
                  />
                }
              >
                <LearningCard.Icon category={course.category} />
                <LearningCard.Content>
                  <LearningCard.Title>{course.name}</LearningCard.Title>
                  {state.selectedCourseId === course.id && state.selectedGroup && (
                    <LearningCard.Description>
                      {schedule.weekday && t(WEEKDAY_TRANSLATION_KEYS[schedule.weekday])}{' '}
                      {schedule.time}
                    </LearningCard.Description>
                  )}
                </LearningCard.Content>
                <LearningCard.Indicator kind="select" />
              </LearningCard.Row>
            </LearningCard.Root>
          ))}
          {queries.courses.isSuccess && state.hasSelectionError && (
            <AuthLayout.Error>
              <span aria-hidden="true" className="i-ph:warning-circle-bold" />
              {state.courses.length > 0 && t('error.course-required')}
              {!state.courses.length && t('error.course-unavailable')}
            </AuthLayout.Error>
          )}
        </div>
      </AuthLayout.Top>

      <AuthLayout.Bottom>
        <Button
          size="lg"
          type="button"
          disabled={!queries.courses.isSuccess}
          onClick={functions.handleNext}
        >
          {t('action.next.title')}
        </Button>
      </AuthLayout.Bottom>
      <Drawer
        open={state.isDrawerOpen}
        onOpenChange={functions.handleDrawerOpenChange}
        showSwipeHandle
      >
        <DrawerContent>
          <StepGroup />
        </DrawerContent>
      </Drawer>
    </AuthLayout.Root>
  )
}
