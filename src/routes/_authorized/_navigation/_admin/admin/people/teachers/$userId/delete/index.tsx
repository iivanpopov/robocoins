import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { AlertDialog, Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { isForbiddenError } from '#/routes/-lib/request-error'

import { TeacherForm } from '../../-components/teacher-form'
import { TeacherGroupRow } from '../../-components/teacher-group-row'
import { TeacherResultPanel } from '../../-components/teacher-result-panel'
import { TeacherUnavailable } from '../../-components/teacher-unavailable'
import { useTeacherDeletePage } from '../../-hooks/use-teacher-delete-page'
import { parseTeacherIdParams } from '../../-lib/parse-teacher-params'

import styles from './index.module.css'

const TeacherDeleteRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/teachers/$userId/delete/',
  })

  return <TeacherDeletePage key={params.userId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/teachers/$userId/delete/',
)({
  params: { parse: (params) => parseTeacherIdParams(params) },
  component: TeacherDeleteRoute,
})

const TeacherDeletePage = () => {
  const { state, functions, features } = useTeacherDeletePage()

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
          <Page.Title>{t('admin.teachers.delete.title')}</Page.Title>
          <Page.Description>
            {!state.isAvailable && t('admin.teachers.delete.description-empty')}
            {state.isAvailable && t('admin.teachers.delete.description', { name: state.name })}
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

      {state.isAvailable && !state.isDeletedLocally && (
        <>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('admin.teachers.delete.groups')}</h2>
            {!!state.groups.length && (
              <div className={styles.groups}>
                {state.groups.map((group) => (
                  <TeacherGroupRow key={group.id} group={group} />
                ))}
              </div>
            )}
            {!state.groups.length && (
              <p className={styles.groupsEmpty}>{t('admin.teachers.delete.groups-empty')}</p>
            )}
            <p className={styles.note}>{t('admin.teachers.delete.reassign-note')}</p>
          </section>

          <TeacherForm
            onSubmit={functions.handleSubmit}
            submitLabel={t('admin.teachers.delete.action')}
            submitClassName={styles.danger}
            note={t('admin.teachers.delete.note')}
          >
            <Field>
              <Field.Label htmlFor="teacher-delete-confirmation">
                {t('admin.teachers.delete.confirm-label')}
              </Field.Label>
              <Input
                id="teacher-delete-confirmation"
                name="confirmation"
                value={features.form.values.confirmation}
                maxLength={200}
                autoComplete="off"
                placeholder={t('teachers.name')}
                aria-invalid={!!features.form.errors.confirmation}
                aria-describedby={
                  (!!features.form.errors.confirmation && 'teacher-delete-error') || undefined
                }
                onChange={(event) => features.form.handleChange('confirmation', event.target.value)}
                onBlur={() => features.form.handleBlur('confirmation')}
              />
              {!!features.form.errors.confirmation && (
                <Field.Error id="teacher-delete-error">
                  {t('admin.teachers.delete.confirm-error')}
                </Field.Error>
              )}
            </Field>
          </TeacherForm>
        </>
      )}

      {state.isAvailable && (
        <AlertDialog.Root open={state.isDialogOpen} onOpenChange={functions.handleDialogOpenChange}>
          <AlertDialog.Content>
            <AlertDialog.Header>
              <AlertDialog.Title>{t('action.delete.confirm-title')}</AlertDialog.Title>
              <AlertDialog.Description>
                {t('admin.teachers.delete.dialog-description', { name: state.name })}
              </AlertDialog.Description>
            </AlertDialog.Header>
            <AlertDialog.Footer>
              <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
              <AlertDialog.Action data-variant="danger" onClick={functions.handleConfirmDelete}>
                {t('action.confirm')}
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      )}

      {state.isAvailable && state.isDeletedLocally && (
        <TeacherResultPanel
          title={t('admin.shared.local-result')}
          description={t('admin.teachers.delete.result-description')}
          details={[
            {
              label: t('role.teacher'),
              value: state.name,
            },
            {
              label: t('admin.teachers.delete.groups'),
              value: t('groups.count', { count: state.groups.length }),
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
