import { useTranslate } from '@kanjou/react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { getCoursesCourseGetQueryOptions } from '#/api/hooks/useGetCoursesCourseGet'
import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getTeacherGroupsTeacherGroupsGetQueryOptions } from '#/api/hooks/useGetTeacherGroupsTeacherGroupsGet'
import { showStudentCredentialsStudentStudentIdCredentialsGetQueryOptions } from '#/api/hooks/useShowStudentCredentialsStudentStudentIdCredentialsGet'
import {
  AlertDialog,
  Button,
  Field,
  IconButton,
  Input,
  InputGroup,
  Loader,
  Popover,
} from '#/components/ui'
import { cn } from '#/lib/cn'
import { AvatarPicker } from '#/routes/-components/avatar-picker'
import { EffectPicker } from '#/routes/-components/effect-picker'
import { InlineError } from '#/routes/-components/inline-error'
import { Page } from '#/routes/-components/page'
import { UserAvatar } from '#/routes/-components/user-avatar'
import { queryClient } from '#/routes/-lib/query'
import { isNotFoundError } from '#/routes/-lib/request-error'
import { StudentNotFound } from '#/routes/_authorized/-components/student-not-found'

import { StudentGroupAssignment } from './-components/student-group-assignment'
import { useStudentEditPage } from './-hooks/use-student-edit-page'

import styles from './index.module.css'

const EditParamsSchema = v.object({
  studentId: v.pipe(
    v.string(),
    v.regex(/^\d+$/),
    v.transform(Number),
    v.safeInteger(),
    v.minValue(1),
  ),
})

const EditSearchSchema = v.object({
  fromGroupId: v.optional(v.pipe(v.number(), v.safeInteger(), v.minValue(1))),
})

const StudentEditPage = () => {
  const { state, queries, mutations, functions } = useStudentEditPage()

  const t = useTranslate()

  return (
    <Page.Root className={styles.page}>
      <Page.Header align="end" position="center">
        <IconButton onClick={functions.handleBack} title={t('history.back')}>
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        {!queries.student.isPending && !queries.student.isError && (
          <Page.Heading>
            <div className={styles.headerIdentity}>
              <span className={styles.headerName}>{state.name}</span>
              <UserAvatar name={state.name} avatar={state.avatar} avatarRing={state.avatarRing} />
            </div>
          </Page.Heading>
        )}
      </Page.Header>
      {queries.student.isPending && <Loader grow className={styles.loader} />}
      {queries.student.isError && (
        <InlineError onRetry={functions.handleRetryStudent} isRetrying={queries.student.isFetching}>
          {t('group.error')}
        </InlineError>
      )}
      {state.isAvailable && (
        <>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('settings.section.account')}</h2>
            <Field.Group>
              <Field>
                <Field.Label htmlFor="student-edit-nickname">
                  {t('field.nickname.label')}
                </Field.Label>
                <div className={styles.nicknameRow}>
                  <Input
                    id="student-edit-nickname"
                    value={state.nickname}
                    placeholder={t('field.student-nickname.placeholder')}
                    maxLength={200}
                    autoComplete="off"
                    onChange={(event) => functions.handleNicknameChange(event.target.value)}
                  />
                  {(state.canSaveNickname || mutations.nickname.isPending) && (
                    <IconButton
                      className={styles.nicknameSave}
                      onClick={functions.handleSaveNickname}
                      disabled={mutations.nickname.isPending}
                      aria-label={t('action.save-nickname')}
                      title={t('action.save-nickname')}
                    >
                      {mutations.nickname.isPending && <Loader />}
                      {!mutations.nickname.isPending && (
                        <span aria-hidden="true" className="i-ph:check-bold" />
                      )}
                    </IconButton>
                  )}
                  {!state.canSaveNickname && !mutations.nickname.isPending && (
                    <Popover.Root>
                      <Popover.Trigger
                        openOnHover
                        delay={150}
                        closeDelay={100}
                        render={
                          <IconButton
                            className={styles.nicknameSave}
                            data-disabled=""
                            aria-disabled="true"
                            aria-label={t('action.save-nickname')}
                          />
                        }
                      >
                        <span aria-hidden="true" className="i-ph:check-bold" />
                      </Popover.Trigger>
                      <Popover.Content side="top" align="end" className={styles.hintPopover}>
                        <Popover.Description className={styles.hintDescription}>
                          {t('student.edit.nickname.disabled-hint')}
                        </Popover.Description>
                      </Popover.Content>
                    </Popover.Root>
                  )}
                </div>
                {mutations.nickname.isError && (
                  <InlineError>{t('student.edit.nickname.error')}</InlineError>
                )}
              </Field>
              <Field>
                <Field.Label htmlFor="student-edit-password">{t('settings.password')}</Field.Label>
                <div className={styles.passwordRow}>
                  <InputGroup.Root>
                    <InputGroup.Addon align="inline-start">
                      <span aria-hidden="true" className="i-ph:lock-simple-bold" />
                    </InputGroup.Addon>
                    <InputGroup.Input
                      id="student-edit-password"
                      type={state.passwordInputType}
                      value={state.password}
                      readOnly
                      autoComplete="new-password"
                    />
                    <InputGroup.Addon align="inline-end">
                      <InputGroup.Button
                        onClick={functions.handleTogglePassword}
                        disabled={queries.credentials.isPending || queries.credentials.isError}
                        aria-label={
                          (state.isPasswordVisible && t('field.password.hide')) ||
                          t('field.password.show')
                        }
                        aria-pressed={state.isPasswordVisible}
                      >
                        {queries.credentials.isPending && <Loader />}
                        {!queries.credentials.isPending && (
                          <span
                            aria-hidden="true"
                            className={cn(
                              state.isPasswordVisible && 'i-ph:eye-slash-bold',
                              !state.isPasswordVisible && 'i-ph:eye-bold',
                            )}
                          />
                        )}
                      </InputGroup.Button>
                    </InputGroup.Addon>
                  </InputGroup.Root>
                  <IconButton
                    className={styles.passwordRegenerate}
                    onClick={functions.handleOpenPasswordDialog}
                    disabled={mutations.passwordRegeneration.isPending}
                    aria-label={t('student.password.regenerate')}
                    title={t('student.password.regenerate')}
                  >
                    {mutations.passwordRegeneration.isPending && <Loader />}
                    {!mutations.passwordRegeneration.isPending && (
                      <span aria-hidden="true" className="i-ph:arrows-clockwise-bold" />
                    )}
                  </IconButton>
                </div>
                {queries.credentials.isError && (
                  <InlineError>{t('student.password.unavailable')}</InlineError>
                )}
                {mutations.passwordRegeneration.isError && (
                  <InlineError
                    onRetry={functions.handleRetryPasswordRegeneration}
                    isRetrying={mutations.passwordRegeneration.isPending}
                  >
                    {t('student.password.regenerate.error')}
                  </InlineError>
                )}
              </Field>
              <Field>
                <Field.Label>{t('profile.edit.personalization')}</Field.Label>
                <div className={styles.personalization}>
                  <div
                    className={styles.tabs}
                    role="group"
                    aria-label={t('profile.edit.personalization')}
                  >
                    <Button
                      type="button"
                      className={styles.tab}
                      aria-pressed={state.avatarTab === 'avatar'}
                      onClick={() => functions.handleAvatarTabChange('avatar')}
                    >
                      {t('profile.edit.tab.avatar')}
                    </Button>
                    <Button
                      type="button"
                      className={styles.tab}
                      aria-pressed={state.avatarTab === 'ring'}
                      onClick={() => functions.handleAvatarTabChange('ring')}
                    >
                      {t('profile.edit.tab.ring')}
                    </Button>
                  </div>
                  {state.avatarTab === 'avatar' && (
                    <AvatarPicker
                      value={state.avatar}
                      onChange={functions.handleAvatarSelect}
                      name={state.name}
                    />
                  )}
                  {state.avatarTab === 'ring' && (
                    <EffectPicker
                      name={state.name}
                      avatar={state.avatar}
                      value={state.avatarRing}
                      persistedValue={state.persistedAvatarRing}
                      onChange={functions.handleAvatarRingSelect}
                    />
                  )}
                  {state.avatarTab === 'avatar' && mutations.avatar.isError && (
                    <InlineError
                      onRetry={functions.handleRetryAvatar}
                      isRetrying={mutations.avatar.isPending}
                    >
                      {t('student.edit.avatar.error')}
                    </InlineError>
                  )}
                  {state.avatarTab === 'ring' && mutations.avatarRing.isError && (
                    <InlineError
                      onRetry={functions.handleRetryAvatarRing}
                      isRetrying={mutations.avatarRing.isPending}
                    >
                      {t('student.edit.avatar.error')}
                    </InlineError>
                  )}
                </div>
              </Field>
            </Field.Group>
            <AlertDialog.Root
              open={state.isPasswordDialogOpen}
              onOpenChange={functions.handlePasswordDialogOpenChange}
            >
              <AlertDialog.Content>
                <AlertDialog.Header>
                  <AlertDialog.Title>
                    {t('student.password.regenerate.confirm.title')}
                  </AlertDialog.Title>
                  <AlertDialog.Description>
                    {t('student.password.regenerate.confirm.description', { student: state.name })}
                  </AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                  <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
                  <AlertDialog.Action
                    data-variant="danger"
                    onClick={functions.handleConfirmPasswordRegeneration}
                  >
                    {t('student.password.regenerate.confirm.action')}
                  </AlertDialog.Action>
                </AlertDialog.Footer>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </section>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('groups.title')}</h2>
            <StudentGroupAssignment
              studentId={state.studentId}
              studentName={state.name}
              studentAvatar={state.avatar}
              studentAvatarRing={state.avatarRing}
              groupIds={state.groupIds}
              onSuccess={functions.handleAssignmentSuccess}
            />
          </section>
        </>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_teacher/student/$studentId/edit/')({
  params: {
    parse: (params) => {
      const result = v.safeParse(EditParamsSchema, params)
      if (!result.success) throw notFound({ routeId: '__root__' })
      return result.output
    },
  },
  validateSearch: (search) => {
    const result = v.safeParse(EditSearchSchema, search)
    return result.success ? result.output : {}
  },
  remountDeps: (props) => props.params.studentId,
  loader: async (props) => {
    const student = await queryClient
      .query(
        getStudentByIdStudentStudentIdGetQueryOptions({
          path: { student_id: props.params.studentId },
        }),
      )
      .catch((error) => {
        if (isNotFoundError(error)) throw notFound({ data: error })
        throw error
      })
    if (!student) throw notFound()

    const [groups] = await Promise.all([
      queryClient.query(getTeacherGroupsTeacherGroupsGetQueryOptions()),
      queryClient.query(getCoursesCourseGetQueryOptions()).catch(() => undefined),
    ])
    const isStudentAccessible = student.group_ids.some((groupId) =>
      groups.some((group) => group.id === groupId),
    )
    if (!isStudentAccessible) throw notFound()

    await queryClient
      .query(
        showStudentCredentialsStudentStudentIdCredentialsGetQueryOptions({
          path: { student_id: props.params.studentId },
        }),
      )
      .catch(() => undefined)
  },
  notFoundComponent: StudentNotFound,
  component: StudentEditPage,
})
