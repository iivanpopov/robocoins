import { useTranslate } from '@kanjou/react'

import { Avatar, AvatarFallback, AvatarImage, Button, Loader } from '#/components/ui'
import { LearningCard } from '#/routes/-components'
import { WEEKDAY_TRANSLATION_KEYS } from '#/routes/-constants'
import { getAvatarUrl, getInitial, parseGroupSchedule } from '#/routes/-utils'
import { AuthLayout } from '#/routes/_auth/-components'

import { RegisterStep } from '../../../-constants'
import { RegisterStepHeader } from '../../register-step-header'
import { useStepView } from './hooks'

import styles from './step-view.module.css'

export const StepView = () => {
  const { state, queries, mutations, functions } = useStepView()

  const t = useTranslate()

  return (
    <AuthLayout.Root>
      <AuthLayout.Top>
        <RegisterStepHeader
          step={5}
          title={t('step.view.title')}
          description={t('step.view.description')}
          backSearch={{ step: RegisterStep.Avatar }}
          viewTransition={{ types: ['slide-backward', 'register-avatar'] }}
        />
        {(state.name || state.avatar || !!state.groups.length) && (
          <div className={styles.card}>
            {(state.name || state.avatar) && (
              <div className={styles.profile}>
                <Avatar className={styles.avatar} aria-hidden="true">
                  {state.avatar && (
                    <AvatarImage
                      className={styles.image}
                      src={getAvatarUrl(state.avatar)}
                      alt=""
                      keepMounted
                    />
                  )}
                  {state.name && (
                    <AvatarFallback className={styles.fallback}>
                      {getInitial(state.name)}
                    </AvatarFallback>
                  )}
                </Avatar>
                {state.name && <p className={styles.name}>{state.name}</p>}
              </div>
            )}
            {!!state.groups.length && (
              <ul role="list" className={styles.groups}>
                {state.groups.map((group) => {
                  const schedule = parseGroupSchedule(group.name)
                  return (
                    <LearningCard.Row key={group.id} className={styles.course} render={<li />}>
                      <LearningCard.Icon category={group.category} />
                      <LearningCard.Content>
                        <LearningCard.Title>{group.courseName}</LearningCard.Title>
                        <LearningCard.Description>
                          {schedule.weekday && (
                            <>{t(WEEKDAY_TRANSLATION_KEYS[schedule.weekday])}, </>
                          )}
                          {schedule.time}
                        </LearningCard.Description>
                      </LearningCard.Content>
                    </LearningCard.Row>
                  )
                })}
              </ul>
            )}
          </div>
        )}
        {queries.courses.isPending && <Loader className={styles.status} />}
        {queries.courses.isError && (
          <AuthLayout.Error
            className={styles.status}
            onRetry={functions.handleRetryCourses}
            isRetrying={queries.courses.isFetching}
          >
            {t('error.description')}
          </AuthLayout.Error>
        )}
        {queries.courses.isSuccess && state.hasIncompleteDraftError && (
          <AuthLayout.Error className={styles.status}>
            <span aria-hidden="true" className="i-ph:warning-circle-bold" />
            {t('error.registration-incomplete')}
          </AuthLayout.Error>
        )}
      </AuthLayout.Top>
      <AuthLayout.Bottom>
        <Button
          size="lg"
          type="button"
          onClick={functions.handleFinish}
          disabled={!queries.courses.isSuccess || mutations.register.isPending}
          aria-busy={mutations.register.isPending}
        >
          {t('action.finish.title')}
        </Button>
      </AuthLayout.Bottom>
    </AuthLayout.Root>
  )
}
