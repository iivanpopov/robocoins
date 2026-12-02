import { useTranslate } from '@kanjou/react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { ResponseError } from '#/api/.kubb/client'
import { getCoursesCourseGetQueryOptions } from '#/api/hooks/useGetCoursesCourseGet'
import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getTeacherGroupsTeacherGroupsGetQueryOptions } from '#/api/hooks/useGetTeacherGroupsTeacherGroupsGet'
import { showStudentCredentialsStudentStudentIdCredentialsGetQueryOptions } from '#/api/hooks/useShowStudentCredentialsStudentStudentIdCredentialsGet'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Field,
  FieldLabel,
  IconButton,
  Input,
  InputGroup,
  Loader,
} from '#/components/ui'
import { InlineError, PageLayout } from '#/routes/-components'
import { UserAvatar } from '#/routes/-components/user-avatar'
import { StudentNotFound } from '#/routes/_authorized/-components/student-not-found'
import { cn } from '#/utils/cn'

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
    <PageLayout.Root bottomSpace className={styles.page}>
      <PageLayout.Header align="end" centered>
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
              <FieldLabel htmlFor="student-edit-nickname">{t('field.nickname.label')}</FieldLabel>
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
              <FieldLabel htmlFor="student-edit-password">{t('settings.password')}</FieldLabel>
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
              <FieldLabel>{t('field.avatar.label')}</FieldLabel>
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
              open={state.isAvatarPickerOpen}
              onOpenChange={functions.handleAvatarPickerOpenChange}
              value={state.pickerAvatar}
              name={state.name}
              onSelect={functions.handlePickerAvatarSelect}
              onSave={functions.handleSaveAvatar}
              isSaving={mutations.avatar.isPending}
              isError={mutations.avatar.isError}
              onRetry={functions.handleRetryAvatar}
            />
            <AlertDialog
              open={state.isPasswordDialogOpen}
              onOpenChange={functions.handlePasswordDialogOpenChange}
            >
              <AlertDialogContent size="sm">
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {t('student.password.regenerate.confirm.title')}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('student.password.regenerate.confirm.description', { student: state.name })}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('action.cancel')}</AlertDialogCancel>
                  <AlertDialogAction
                    data-variant="danger"
                    onClick={functions.handleConfirmPasswordRegeneration}
                  >
                    {t('student.password.regenerate.confirm.action')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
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
  remountDeps: ({ params }) => params.studentId,
  loader: async ({ context, params }) => {
    const student = await context.queryClient
      .query(
        getStudentByIdStudentStudentIdGetQueryOptions({ path: { student_id: params.studentId } }),
      )
      .catch((error) => {
        if (ResponseError.is(error) && error.status === 404) throw notFound({ data: error })
        throw error
      })
    if (!student) throw notFound()

    const [groups] = await Promise.all([
      context.queryClient.query(getTeacherGroupsTeacherGroupsGetQueryOptions()),
      context.queryClient.query(getCoursesCourseGetQueryOptions()).catch(() => undefined),
    ])
    const isStudentAccessible = student.group_ids.some((groupId) =>
      groups.some((group) => group.id === groupId),
    )
    if (!isStudentAccessible) throw notFound()

    await context.queryClient
      .query(
        showStudentCredentialsStudentStudentIdCredentialsGetQueryOptions({
          path: { student_id: params.studentId },
        }),
      )
      .catch(() => undefined)
  },
  notFoundComponent: StudentNotFound,
  component: StudentEditPage,
})
