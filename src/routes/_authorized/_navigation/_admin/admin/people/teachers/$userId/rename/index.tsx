import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { isForbiddenError } from '#/routes/-lib/request-error'

import { TeacherForm } from '../../-components/teacher-form'
import { TeacherResultPanel } from '../../-components/teacher-result-panel'
import { TeacherUnavailable } from '../../-components/teacher-unavailable'
import { useTeacherRenamePage } from '../../-hooks/use-teacher-rename-page'
import { parseTeacherIdParams } from '../../-lib/parse-teacher-params'

import styles from './index.module.css'

const TeacherRenameRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/teachers/$userId/rename/',
  })

  return <TeacherRenamePage key={params.userId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/teachers/$userId/rename/',
)({
  params: { parse: (params) => parseTeacherIdParams(params) },
  component: TeacherRenameRoute,
})

const TeacherRenamePage = () => {
  const { state, functions, features } = useTeacherRenamePage()

  const t = useTranslate()

  const errorMessage = isForbiddenError(state.error)
    ? t('admin.teachers.error.forbidden')
    : undefined

  return (
    <Page.Root>
      <Page.Header>
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/people/teachers/$userId" params={{ userId: state.teacherId }} />}
          title={t('navigation.profile')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.teachers.rename.title')}</Page.Title>
          <Page.Description>
            {!state.isAvailable && t('admin.teachers.rename.description-empty')}
            {state.isAvailable && t('admin.teachers.rename.description', { name: state.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.notFound && (
        <RequestError
          error={state.error}
          fallback={t('admin.teachers.profile.error')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      <TeacherUnavailable
        isNotFound={state.notFound}
        isNotTeacher={state.notTeacher}
        isMismatch={state.isMismatch}
      />

      {state.isAvailable && !state.renamedName && (
        <TeacherForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.teachers.rename.submit')}
          isSubmitDisabled={state.isUnchanged}
          note={t('admin.teachers.rename.note')}
        >
          <Field>
            <Field.Label htmlFor="teacher-rename-name">{t('teachers.name')}</Field.Label>
            <Input
              id="teacher-rename-name"
              name="name"
              value={features.form.values.name}
              maxLength={200}
              autoComplete="off"
              placeholder={t('field.full-name.placeholder')}
              aria-invalid={!!features.form.errors.name}
              onChange={(event) => features.form.handleChange('name', event.target.value)}
              onBlur={() => features.form.handleBlur('name')}
            />
            {!!features.form.errors.name && (
              <Field.Error>{t('admin.teachers.rename.name-error')}</Field.Error>
            )}
            {state.isUnchanged && (
              <Field.Description>{t('admin.teachers.rename.same')}</Field.Description>
            )}
          </Field>
        </TeacherForm>
      )}

      {state.isAvailable && !!state.renamedName && (
        <TeacherResultPanel
          title={t('admin.shared.local-result')}
          description={t('admin.teachers.rename.result-description')}
          details={[
            {
              label: t('admin.teachers.rename.current'),
              value: state.name,
            },
            {
              label: t('admin.teachers.rename.proposed'),
              value: state.renamedName,
            },
          ]}
        >
          <div className={styles.actions}>
            <Button
              nativeButton={false}
              render={
                <Link to="/admin/people/teachers/$userId" params={{ userId: state.teacherId }} />
              }
            >
              {t('navigation.profile')}
            </Button>
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link to="/admin/people/teachers" />}
            >
              {t('admin.teachers.result.list')}
            </Button>
          </div>
        </TeacherResultPanel>
      )}
    </Page.Root>
  )
}
