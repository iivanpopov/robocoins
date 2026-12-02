import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  IconButton,
  Input,
  Loader,
} from '#/components/ui'
import { AvatarPicker } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'
import { UserAvatar } from '#/routes/-components/user-avatar'

import { StudentRequestError } from '../-components'
import { parseStudentIdParams } from '../-utils'
import { useStudentEditPage } from './-hooks'

import styles from './index.module.css'

const StudentEditRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/students/$studentId/edit/',
  })

  return <StudentEditPage key={params.studentId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/students/$studentId/edit/',
)({
  params: { parse: (params) => parseStudentIdParams(params) },
  component: StudentEditRoute,
})

const StudentEditPage = () => {
  const { state, mutations, functions, features } = useStudentEditPage()

  const t = useTranslate()

  const nicknameDescription =
    [
      state.isNicknameUnchanged && 'student-edit-nickname-hint',
      features.nicknameField.error && 'student-edit-nickname-error',
    ]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <PageLayout.Root bottomSpace>
      <PageLayout.Header>
        <IconButton
          nativeButton={false}
          render={
            <Link to="/admin/people/students/$studentId" params={{ studentId: state.studentId }} />
          }
          title={t('navigation.profile')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('students.edit.title')}</PageLayout.Title>
          <PageLayout.Description>{t('students.edit.description')}</PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.student && (
        <StudentRequestError
          status={state.errorStatus}
          message={t('students.profile.error')}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {!!state.student && (
        <>
          <article className={styles.card}>
            <div className={styles.identity}>
              <UserAvatar
                name={state.student.name}
                avatar={state.student.avatar}
                avatarRing={state.student.avatar_ring}
                size="lg"
                className={styles.avatar}
              />
              <div className={styles['identity-copy']}>
                <span className={styles.name}>{state.student.name}</span>
                <span className={styles.hint}>{t('students.edit.nickname.description')}</span>
              </div>
            </div>
          </article>

          <section className={styles.card}>
            <h2 className={styles['section-title']}>{t('field.nickname.label')}</h2>
            <form className={styles.form} onSubmit={functions.handleSubmitNickname} noValidate>
              <Field>
                <FieldLabel htmlFor="student-edit-nickname">
                  {t('field.student-nickname.placeholder')}
                </FieldLabel>
                <Input
                  id="student-edit-nickname"
                  name="nickname"
                  value={features.nicknameField.value}
                  maxLength={200}
                  autoComplete="off"
                  placeholder={t('field.student-nickname.placeholder')}
                  aria-invalid={!!features.nicknameField.error}
                  aria-describedby={nicknameDescription}
                  onChange={(event) => features.nicknameField.handleChange(event.target.value)}
                  onBlur={features.nicknameField.handleBlur}
                />
                {!!features.nicknameField.error && (
                  <FieldError id="student-edit-nickname-error">
                    {t('students.edit.nickname.error')}
                  </FieldError>
                )}
                {state.isNicknameUnchanged && (
                  <FieldDescription id="student-edit-nickname-hint">
                    {t('students.edit.nickname.same')}
                  </FieldDescription>
                )}
              </Field>

              {mutations.nickname.isError && (
                <StudentRequestError
                  status={state.nicknameErrorStatus}
                  message={t('students.edit.nickname.save-error')}
                  onRetry={functions.handleRetryNickname}
                  isRetrying={mutations.nickname.isPending}
                />
              )}
              {mutations.nickname.isSuccess && (
                <p role="status" className={styles.status}>
                  {t('students.edit.nickname.saved')}
                </p>
              )}

              <div className={styles.actions}>
                <Button
                  type="submit"
                  disabled={mutations.nickname.isPending || !state.canSaveNickname}
                  aria-busy={mutations.nickname.isPending}
                >
                  {mutations.nickname.isPending && <Loader />}
                  {t('action.save-nickname')}
                </Button>
              </div>
            </form>
          </section>

          <section className={styles.card}>
            <h2 className={styles['section-title']}>{t('field.avatar.label')}</h2>
            <p className={styles.note}>{t('students.edit.avatar.description')}</p>
            <form className={styles.form} onSubmit={functions.handleSubmitAvatar} noValidate>
              <AvatarPicker
                value={features.avatarField.value}
                onChange={features.avatarField.handleChange}
                name={state.student?.name ?? ''}
                disabled={mutations.avatar.isPending}
              />

              {mutations.avatar.isError && (
                <StudentRequestError
                  status={state.avatarErrorStatus}
                  message={t('students.edit.avatar.save-error')}
                  onRetry={functions.handleRetryAvatar}
                  isRetrying={mutations.avatar.isPending}
                />
              )}
              {mutations.avatar.isSuccess && (
                <p role="status" className={styles.status}>
                  {t('students.edit.avatar.saved')}
                </p>
              )}

              <div className={styles.actions}>
                <Button
                  type="submit"
                  disabled={mutations.avatar.isPending || state.isAvatarUnchanged}
                  aria-busy={mutations.avatar.isPending}
                >
                  {mutations.avatar.isPending && <Loader />}
                  {t('action.save-avatar')}
                </Button>
              </div>
            </form>
          </section>
        </>
      )}
    </PageLayout.Root>
  )
}
