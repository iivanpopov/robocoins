import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { getCoursesCourseGetQueryOptions } from '#/api/hooks/useGetCoursesCourseGet'
import { getTeacherGroupsTeacherGroupsGetQueryOptions } from '#/api/hooks/useGetTeacherGroupsTeacherGroupsGet'
import { ChipGroup, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components/inline-error'
import { LearningCard } from '#/routes/-components/learning-card'
import { Page } from '#/routes/-components/page'
import { ThemedChip } from '#/routes/-components/themed-chip'
import { ALL_COURSE_CATEGORIES, WEEKDAY_TRANSLATION_KEYS } from '#/routes/-constants/constants'
import { queryClient } from '#/routes/-lib/query'

import { useGroupPage } from './-hooks/use-group-page'

import styles from './index.module.css'

const GroupPage = () => {
  const { state, functions } = useGroupPage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header>
        <Page.Heading>
          <Page.Title>{t('group.select.title')}</Page.Title>
        </Page.Heading>
      </Page.Header>

      <ChipGroup.Root className={styles.themesBar}>
        <ChipGroup.Item
          type="button"
          selected={state.selectedTheme === ALL_COURSE_CATEGORIES}
          onClick={() => functions.handleThemeSelect(ALL_COURSE_CATEGORIES)}
        >
          {t('group.filter.all', { count: state.allGroupsCount })}
        </ChipGroup.Item>
        {state.categories.map((category) => (
          <ThemedChip
            key={category}
            type="category"
            value={category}
            selected={state.selectedTheme === category}
            onClick={() => functions.handleThemeSelect(category)}
          >
            {t('course.category', { category })}
          </ThemedChip>
        ))}
      </ChipGroup.Root>

      {state.isPending && <Loader grow label={t('status.loading')} />}
      {state.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={state.isRetrying}>
          {t('group.error')}
        </InlineError>
      )}
      {!state.isPending && !state.isError && (
        <div className={styles.grid}>
          {state.groups.map((group, i) => {
            return (
              <div
                key={group.id}
                className={styles.groupEntry}
                data-current={group.isActive || undefined}
              >
                {group.isActive && i === 0 && (
                  <p className={styles.currentCaption}>
                    {!state.hasMultipleActiveGroups && t('group.current')}
                    {state.hasMultipleActiveGroups && t('group.current.multiple')}
                  </p>
                )}
                <LearningCard.Root>
                  <LearningCard.Row
                    render={<Link to="/group/$groupId" params={{ groupId: String(group.id) }} />}
                  >
                    <LearningCard.Icon category={group.category} />
                    <LearningCard.Content>
                      <LearningCard.Title>{group.course_name}</LearningCard.Title>
                      <LearningCard.Description>
                        {!!group.schedule.weekday && (
                          <>{t(WEEKDAY_TRANSLATION_KEYS[group.schedule.weekday])}, </>
                        )}
                        {group.schedule.time}
                      </LearningCard.Description>
                    </LearningCard.Content>
                    <LearningCard.Meta>
                      <span>{t('group.students-count', { count: group.students_count })}</span>
                      <LearningCard.Indicator kind="navigate" />
                    </LearningCard.Meta>
                  </LearningCard.Row>
                </LearningCard.Root>
              </div>
            )
          })}
        </div>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_teacher/group/')({
  loader: async () => {
    await Promise.allSettled([
      queryClient.query(getCoursesCourseGetQueryOptions()),
      queryClient.query(getTeacherGroupsTeacherGroupsGetQueryOptions()),
    ])
  },
  component: GroupPage,
})
