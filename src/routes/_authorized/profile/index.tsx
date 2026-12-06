import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'
import type { CSSProperties } from 'react'

import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import type { StudentProfileResponse } from '#/api/types'
import { AlertDialog, IconButton, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { Page } from '#/routes/-components/page'
import { AchievementsPreview } from '#/routes/_authorized/-components/achievements-preview'
import { StudentProfile } from '#/routes/_authorized/-components/student-profile'

import { ProfileEditor } from './-components'
import { useProfilePage } from './-hooks'

import styles from './index.module.css'

const ProfilePage = () => {
  const { state, queries, functions } = useProfilePage()

  const t = useTranslate()

  return (
    <StudentProfile.Root
      className={styles.root}
      data-editing={state.isEditing || undefined}
      style={{ '--keyboard-inset': `${state.keyboardInset}px` } as CSSProperties}
    >
      {!state.isEditing && <StudentProfile.Sky />}
      <Page.Header position="center">
        <IconButton onClick={functions.handleBack} title={t('history.back')}>
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        {!state.isEditing && (
          <Page.Actions>
            <IconButton
              variant="ghost"
              onClick={functions.handleStartEditing}
              title={t('profile.edit.action')}
              aria-label={t('profile.edit.action')}
            >
              <span aria-hidden="true" className="i-ph:pencil-simple-bold" />
            </IconButton>
          </Page.Actions>
        )}
      </Page.Header>
      {queries.student.isPending && <Loader grow className={styles.loader} />}
      {queries.student.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={queries.student.isFetching}>
          {t('group.error')}
        </InlineError>
      )}
      {!!state.profile && (
        <>
          {state.isEditing && (
            <ProfileEditor
              name={state.profile.name}
              nicknameDraft={state.nicknameDraft}
              avatarDraft={state.avatarDraft}
              ringDraft={state.ringDraft}
              persistedRing={state.persistedRing}
              activeTab={state.activeTab}
              fieldSaveStates={state.fieldSaveStates}
              saveOutcome={state.saveOutcome}
              isSaving={state.isSaving}
              isNicknameEmpty={state.isNicknameEmpty}
              hasUnsavedChanges={state.hasUnsavedChanges}
              onNicknameChange={functions.handleNicknameChange}
              onAvatarSelect={functions.handleAvatarSelect}
              onRingSelect={functions.handleRingSelect}
              onTabChange={functions.handleTabChange}
              onSave={functions.handleSave}
              onCancel={functions.handleCancelEditing}
            />
          )}
          {!state.isEditing && (
            <>
              <StudentProfile.Identity
                name={state.profile.name}
                avatar={state.avatar}
                avatarRing={state.avatarRing}
              />
              <StudentProfile.Balance balance={state.profile.balance} />
              <AchievementsPreview.Root variant="profile">
                <AchievementsPreview.Header>
                  <AchievementsPreview.Title>
                    {t('achievements.preview.title')}
                  </AchievementsPreview.Title>
                  <AchievementsPreview.AllLink />
                </AchievementsPreview.Header>
                <AchievementsPreview.Collection studentId={state.profile.id} />
              </AchievementsPreview.Root>
              <StudentProfile.Courses courseNames={state.profile.course_names} />
            </>
          )}
        </>
      )}
      <AlertDialog.Root
        open={state.isNavigationBlocked}
        onOpenChange={functions.handleNavigationDialogOpenChange}
      >
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t('profile.edit.leave.title')}</AlertDialog.Title>
            <AlertDialog.Description>{t('profile.edit.leave.description')}</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>{t('profile.edit.leave.stay')}</AlertDialog.Cancel>
            <AlertDialog.Action onClick={functions.handleConfirmNavigation}>
              {t('profile.edit.leave.confirm')}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </StudentProfile.Root>
  )
}

export const Route = createFileRoute('/_authorized/profile/')({
  loader: async ({ context }) => {
    const profile = context.user as StudentProfileResponse
    await context.queryClient
      .query(
        getStudentByIdStudentStudentIdGetQueryOptions({
          path: { student_id: profile.id },
        }),
      )
      .catch(() => undefined)
  },
  component: ProfilePage,
})
