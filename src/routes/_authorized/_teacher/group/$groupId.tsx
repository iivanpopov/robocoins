import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import CoinBoldIcon from '~icons/ph/coin-bold'

import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { getCoursesCourseGetQueryOptions } from '#/api/hooks/useGetCoursesCourseGet'
import { getGroupByIdGroupIdGroupIdGetQueryOptions } from '#/api/hooks/useGetGroupByIdGroupIdGroupIdGet'
import { AlertDialog, Button, IconButton, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components/inline-error'
import { Page } from '#/routes/-components/page'
import { UserCard } from '#/routes/-components/user-card'
import { WEEKDAY_TRANSLATION_KEYS } from '#/routes/-constants'
import { queryClient } from '#/routes/-lib/query'

import { LessonRewards } from './-components/lesson-rewards'
import { RewardsGuide } from './-components/rewards-guide'
import { StudentDrawer } from './-components/student-drawer'
import { StudentSearchBar } from './-components/student-search-bar'
import { useGroupStudentsPage } from './-hooks/use-group-students-page'

import styles from './$groupId.module.css'

const GroupStudentsPage = () => {
  const { state, mutations, functions } = useGroupStudentsPage()

  const t = useTranslate()

  return (
    <Page.Root className={styles.page}>
      <Page.Header align="end" position="center" size="compact">
        <Page.Actions>
          <IconButton nativeButton={false} render={<Link to="/group" />} title={t('group.back')}>
            <ArrowLeftBoldIcon />
          </IconButton>
          <RewardsGuide />
        </Page.Actions>
        <Page.Heading>
          <Page.Title title={state.courseName}>{state.courseName}</Page.Title>
          <Page.Description>
            {!!state.schedule.weekday && t(WEEKDAY_TRANSLATION_KEYS[state.schedule.weekday])}
            {!!state.schedule.weekday && !!state.schedule.time && ', '}
            {state.schedule.time}
          </Page.Description>
        </Page.Heading>
      </Page.Header>

      <StudentSearchBar
        searchQuery={state.searchQuery}
        onSearchChange={functions.handleSearchChange}
        sortOrder={state.sortOrder}
        onSortChange={functions.handleSortChange}
      />

      {state.isPending && <Loader grow className={styles.loader} />}
      {state.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={state.isRetrying}>
          {t('group.error')}
        </InlineError>
      )}
      {!state.isPending && !state.isError && !state.hasStudents && (
        <div className={styles.empty}>
          {!state.searchQuery && t('student.group-empty')}
          {!!state.searchQuery && t('student.empty')}
        </div>
      )}

      {state.hasStudents && (
        <div className={styles.studentList}>
          {state.students.map((student) => {
            return (
              <UserCard.Root
                key={student.id}
                render={
                  <button type="button" onClick={() => functions.handleSelectStudent(student)} />
                }
              >
                <UserCard.Avatar
                  name={student.name}
                  avatar={student.avatar}
                  avatarRing={student.avatar_ring}
                />
                <UserCard.Content>
                  <UserCard.Name>{student.name}</UserCard.Name>
                  <LessonRewards studentId={student.id} now={state.now} />
                </UserCard.Content>
                <UserCard.Meta>
                  <UserCard.Balance value={student.balance} />
                  <UserCard.Indicator />
                </UserCard.Meta>
              </UserCard.Root>
            )
          })}
        </div>
      )}

      <div className={styles.practiceAward}>
        <AlertDialog.Root
          open={state.isPracticeDialogOpen}
          onOpenChange={functions.handlePracticeDialogOpenChange}
        >
          <AlertDialog.Trigger
            render={<Button className={styles.practiceAwardBtn} />}
            disabled={!state.canAwardPractice || mutations.awardPractice.isPending}
          >
            <CoinBoldIcon />
            {t('group.practice.award')}
          </AlertDialog.Trigger>
          <AlertDialog.Content>
            <AlertDialog.Header>
              <AlertDialog.Title>{t('group.practice.confirm.title')}</AlertDialog.Title>
              <AlertDialog.Description>
                {t('group.practice.confirm.description', { count: state.studentsCount })}
              </AlertDialog.Description>
            </AlertDialog.Header>
            {mutations.awardPractice.isError && (
              <InlineError>{t('group.practice.error')}</InlineError>
            )}
            <AlertDialog.Footer>
              <AlertDialog.Cancel disabled={mutations.awardPractice.isPending}>
                {t('action.cancel')}
              </AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={functions.handleAwardPractice}
                disabled={!state.canAwardPractice || mutations.awardPractice.isPending}
                aria-busy={mutations.awardPractice.isPending}
              >
                {mutations.awardPractice.isPending && <Loader />}
                {t('action.award')}
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </div>

      <StudentDrawer
        isOpen={state.isDrawerOpen}
        groupId={state.groupId}
        student={state.selectedStudent}
        onOpenChange={functions.handleDrawerOpenChange}
        onOpenChangeComplete={functions.handleDrawerOpenChangeComplete}
      />
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_teacher/group/$groupId')({
  loader: async (props) => {
    await Promise.allSettled([
      queryClient.query(
        getGroupByIdGroupIdGroupIdGetQueryOptions({
          path: { group_id: Number(props.params.groupId) },
        }),
      ),
      queryClient.query(getCoursesCourseGetQueryOptions()),
      queryClient.query(getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions()),
    ])
  },
  component: GroupStudentsPage,
})
