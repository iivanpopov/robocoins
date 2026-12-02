import { useTranslate } from '@kanjou/react'

import {
  Button,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Loader,
  Typography,
} from '#/components/ui'
import { LearningCard } from '#/routes/-components'
import { WEEKDAY_TRANSLATION_KEYS } from '#/routes/-constants'
import { parseGroupSchedule } from '#/routes/-utils'
import { AuthLayout } from '#/routes/_auth/-components'

import { useStepGroup } from './hooks'

import styles from './step-group.module.css'

export const StepGroup = () => {
  const { state, queries, functions } = useStepGroup()

  const t = useTranslate()

  return (
    <AuthLayout.Form className={styles.form} onSubmit={functions.handleSubmit}>
      <DrawerHeader className={styles.header}>
        <DrawerTitle className={styles.title}>{t('step.group.title')}</DrawerTitle>
        {state.course && (
          <DrawerDescription className={styles.description}>
            {t('step.group.description', { course: state.course.name })}
          </DrawerDescription>
        )}
      </DrawerHeader>
      <div className={styles.groups}>
        {queries.courses.isPending && <Loader />}
        {queries.courses.isError && (
          <AuthLayout.Error
            onRetry={functions.handleRetryCourses}
            isRetrying={queries.courses.isFetching}
          >
            {t('error.description')}
          </AuthLayout.Error>
        )}
        {queries.courses.isSuccess && !state.course?.groups?.length && (
          <Typography variant="caption">{t('step.selection.empty')}</Typography>
        )}
        {state.course?.groups?.map((group) => {
          const schedule = parseGroupSchedule(group.name)
          return (
            <LearningCard.Root key={group.id} size="lg" selection="check">
              <LearningCard.Row
                render={
                  <button
                    type="button"
                    aria-pressed={state.selectedGroupId === group.id}
                    onClick={() => functions.handleSelectGroup(group.id)}
                  />
                }
              >
                <LearningCard.Content>
                  {schedule.weekday && (
                    <LearningCard.Title>
                      {t(WEEKDAY_TRANSLATION_KEYS[schedule.weekday])}
                    </LearningCard.Title>
                  )}
                  <LearningCard.Description>{schedule.time}</LearningCard.Description>
                </LearningCard.Content>
                <LearningCard.Indicator kind="select" />
              </LearningCard.Row>
            </LearningCard.Root>
          )
        })}
        {queries.courses.isSuccess && state.hasSelectionError && (
          <AuthLayout.Error>
            <span aria-hidden="true" className="i-ph:warning-circle-bold" />
            {t('error.group-required')}
          </AuthLayout.Error>
        )}
      </div>
      {!!state.course?.groups?.length && (
        <DrawerFooter className={styles.footer}>
          <Button size="lg" type="submit" disabled={!queries.courses.isSuccess}>
            {t('action.next.title')}
          </Button>
        </DrawerFooter>
      )}
    </AuthLayout.Form>
  )
}
