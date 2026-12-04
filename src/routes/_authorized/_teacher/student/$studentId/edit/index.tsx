import { useTranslate } from '@kanjou/react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { ResponseError } from '#/api/.kubb/client'
import { getCoursesCourseGetQueryOptions } from '#/api/hooks/useGetCoursesCourseGet'
import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getTeacherGroupsTeacherGroupsGetQueryOptions } from '#/api/hooks/useGetTeacherGroupsTeacherGroupsGet'
import { showStudentCredentialsStudentStudentIdCredentialsGetQueryOptions } from '#/api/hooks/useShowStudentCredentialsStudentStudentIdCredentialsGet'
import { AlertDialog, Button, Field, IconButton, Input, InputGroup, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError, PageLayout } from '#/routes/-components'
import { UserAvatar } from '#/routes/-components/user-avatar'
import { StudentNotFound } from '#/routes/_authorized/-components/student-not-found'

import { AvatarPicker, StudentGroupAssignment } from './-components'
import { useStudentEditPage } from './-hooks'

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
    <PageLayout.Root hasBottomSpace className={styles.page}>
      <PageLayout.Header align="end" position="center">
        <IconButton onClick={functions.handleBack} title={t('history.back')}>
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        {!queries.student.isPending && !queries.student.isError && (
          <PageLayout.Heading>
            <div className={styles['header-identity']}>
              <span className={styles['header-name']}>{state.name}</span>
              <UserAvatar name={state.name} avatar={state.avatar} avatarRing={state.avatarRing} />
            </div>
          </PageLayout.Heading>
        )}
      </PageLayout.Header>
      {queries.student.isPending && <Loader grow className={styles.loader} />}
      {queries.student.isError && (
        <InlineError onRetry={functions.handleRetryStudent} isRetrying={queries.student.isFetching}>
          {t('group.error')}
        </InlineError>
      )}
      {state.isAvailable && (
        <>
          <section className={styles.section}>
            <h2 className={styles['section-title']}>{t('settings.section.account')}</h2>
            <Field>
              <Field.Label htmlFor="student-edit-nickname">{t('field.nickname.label')}</Field.Label>
              <div className={styles['nickname-row']}>
                <Input
                  id="student-edit-nickname"
                  value={state.nickname}
                  placeholder={t('field.student-nickname.placeholder')}
                  maxLength={200}
                  autoComplete="off"
                  onChange={(event) => functions.handleNicknameChange(event.target.value)}
                />
                <IconButton
                  className={styles['nickname-save']}
                  onClick={functions.handleSaveNickname}
                  disabled={mutations.nickname.isPending || !state.canSaveNickname}
                  aria-label={t('action.save-nickname')}
                  title={t('action.save-nickname')}
                >
                  {mutations.nickname.isPending && <Loader />}
                  {!mutations.nickname.isPending && (
                    <span aria-hidden="true" className="i-ph:check-bold" />
                  )}
                </IconButton>
              </div>
              {mutations.nickname.isError && (
                <InlineError>{t('student.edit.nickname.error')}</InlineError>
              )}
            </Field>
            <Field>
              <Field.Label htmlFor="student-edit-password">{t('settings.password')}</Field.Label>
              <div className={styles['password-row']}>
                <InputGroup.Root>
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
                  className={styles['password-regenerate']}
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
              <Field.Label>{t('field.avatar.label')}</Field.Label>
              <div className={styles['avatar-field']}>
                <UserAvatar
                  name={state.name}
                  avatar={state.avatar}
                  avatarRing={state.avatarRing}
                  size="lg"
                />
                <Button variant="ghost" onClick={functions.handleOpenAvatarPicker}>
                  {t('student.edit.avatar.change')}
                </Button>
              </div>
            </Field>
            <AvatarPicker
              isOpen={state.isAvatarPickerOpen}
              onOpenChange={functions.handleAvatarPickerOpenChange}
              value={state.pickerAvatar}
              name={state.name}
              onSelect={functions.handlePickerAvatarSelect}
              onSave={functions.handleSaveAvatar}
              isSaving={mutations.avatar.isPending}
              isError={mutations.avatar.isError}
              onRetry={functions.handleRetryAvatar}
            />
            <AlertDialog.Root
              open={state.isPasswordDialogOpen}
              onOpenChange={functions.handlePasswordDialogOpenChange}
            >
              <AlertDialog.Content size="sm">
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
            <h2 className={styles['section-title']}>{t('groups.title')}</h2>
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
    </PageLayout.Root>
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
    const student = await props.context.queryClient
      .query(
        getStudentByIdStudentStudentIdGetQueryOptions({
          path: { student_id: props.params.studentId },
        }),
      )
      .catch((error) => {
        if (ResponseError.is(error) && error.status === 404) throw notFound({ data: error })
        throw error
      })
    if (!student) throw notFound()

    const [groups] = await Promise.all([
      props.context.queryClient.query(getTeacherGroupsTeacherGroupsGetQueryOptions()),
      props.context.queryClient.query(getCoursesCourseGetQueryOptions()).catch(() => undefined),
    ])
    const isStudentAccessible = student.group_ids.some((groupId) =>
      groups.some((group) => group.id === groupId),
    )
    if (!isStudentAccessible) throw notFound()

    await props.context.queryClient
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
