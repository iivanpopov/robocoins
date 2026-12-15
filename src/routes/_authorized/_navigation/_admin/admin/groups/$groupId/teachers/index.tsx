import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import ChalkboardTeacherBoldIcon from '~icons/ph/chalkboard-teacher-bold'

import { Button, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { formatGroupSchedule } from '#/routes/-lib/parse-group-schedule'
import { getHttpStatus, isForbiddenError } from '#/routes/-lib/request-error'

import { GroupEmptyState } from '../../-components/group-empty-state'
import { GroupForm } from '../../-components/group-form'
import { GroupResultPanel } from '../../-components/group-result-panel'
import { TeacherCompositionLabel } from '../../-components/teacher-composition-label'
import { TeacherPicker } from '../../-components/teacher-picker'
import { parseGroupIdParams } from '../../-lib/parse-group-params'
import { isDefiniteTeacherAssignmentFailure } from '../../-lib/teacher-assignment-error'

import { useGroupTeachersPage } from './-hooks/use-group-teachers-page'

const GroupTeachersRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/teachers/',
  })

  return <GroupTeachersPage key={params.groupId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/groups/$groupId/teachers/',
)({
  params: { parse: (params) => parseGroupIdParams(params) },
  component: GroupTeachersRoute,
})

const GroupTeachersPage = () => {
  const { state, mutations, functions, features } = useGroupTeachersPage()

  const t = useTranslate()

  const savedTeacherIds = state.savedTeacherIds
  const readErrorMessage = isForbiddenError(state.readError)
    ? t('admin.groups.error.forbidden')
    : undefined
  const mutationErrorStatus = getHttpStatus(mutations.assignTeachers.error)
  let mutationErrorMessage: string | undefined
  if (mutationErrorStatus === 403) mutationErrorMessage = t('admin.groups.error.forbidden')
  else if (mutationErrorStatus === 422) {
    mutationErrorMessage = t('admin.groups.teachers.error.validation')
  } else if (isDefiniteTeacherAssignmentFailure(mutations.assignTeachers.error)) {
    mutationErrorMessage = t('admin.groups.teachers.error.rejected')
  }

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          title={t('admin.groups.back-to-group')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.groups.teachers.title')}</Page.Title>
          <Page.Description>
            {!state.group && t('admin.groups.teachers.description-empty')}
            {!!state.group &&
              t('admin.groups.teachers.description', {
                group: formatGroupSchedule(state.group.name, t),
              })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.readError}
          fallback={t(state.readErrorFallback)}
          message={readErrorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <GroupEmptyState
          icon={ChalkboardTeacherBoldIcon}
          title={t('admin.groups.not-found.title')}
          description={t('admin.groups.not-found.description')}
        >
          <Button nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupEmptyState>
      )}

      {!!state.group && !savedTeacherIds && (
        <GroupForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.groups.teachers.submit')}
          isSubmitDisabled={!state.isReady}
          isSubmitting={state.isSubmitting}
          note={t('admin.groups.teachers.note')}
        >
          <TeacherPicker
            label={t('teachers.title')}
            options={state.pickerOptions}
            selectedIds={features.form.values.teacherIds}
            onChange={(teacherIds) => features.form.handleChange('teacherIds', teacherIds)}
            isDisabled={state.isSubmitting}
            isPending={state.isPending}
            isError={state.isError}
            isRetrying={state.isTeachersFetching}
            onRetry={functions.handleRetryTeachers}
            isInvalid={!!features.form.errors.teacherIds}
          />

          {mutations.assignTeachers.isError && (
            <RequestError
              error={mutations.assignTeachers.error}
              fallback={t('admin.groups.teachers.error')}
              message={mutationErrorMessage}
            />
          )}
        </GroupForm>
      )}

      {!!state.group && !!savedTeacherIds && (
        <GroupResultPanel
          tone="success"
          title={t('admin.groups.teachers.success-title')}
          description={t('admin.groups.teachers.success-description', {
            group: formatGroupSchedule(state.group.name, t),
          })}
          details={[
            {
              label: t('groups.label'),
              value: formatGroupSchedule(state.group.name, t),
            },
            {
              label: t('admin.groups.teachers.result-new'),
              value: (
                <TeacherCompositionLabel
                  teacherIds={savedTeacherIds}
                  teacherNames={state.savedTeacherNames}
                />
              ),
            },
          ]}
        >
          <Button
            nativeButton={false}
            render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          >
            {t('admin.groups.back-to-group')}
          </Button>
        </GroupResultPanel>
      )}
    </Page.Root>
  )
}
