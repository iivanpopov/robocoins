import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import { Button, IconButton, Loader } from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import {
  GroupEmptyState,
  GroupForm,
  GroupRequestError,
  GroupResultPanel,
  TeacherCompositionLabel,
  TeacherPicker,
} from '../../-components'
import { parseGroupIdParams } from '../../-lib'
import { useGroupTeachersPage } from './-hooks'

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
  const { state, functions, features } = useGroupTeachersPage()

  const t = useTranslate()

  const savedTeacherIds = state.savedTeacherIds

  return (
    <PageLayout.Root>
      <PageLayout.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          title={t('admin.groups.back-to-group')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.groups.teachers.title')}</PageLayout.Title>
          <PageLayout.Description>
            {!state.group && t('admin.groups.teachers.description-empty')}
            {!!state.group && t('admin.groups.teachers.description', { group: state.group.name })}
          </PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {state.isError && !!state.errorMessage && (
        <GroupRequestError
          message={state.errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <GroupEmptyState
          icon="i-ph:chalkboard-teacher-bold"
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
            selectedIds={features.teachersField.value}
            onChange={features.teachersField.handleChange}
            isDisabled={state.isSubmitting}
            isPending={state.isPending}
            isError={state.isError}
            isRetrying={state.isTeachersFetching}
            onRetry={functions.handleRetryTeachers}
            isInvalid={!!features.teachersField.error}
          />

          {!!state.mutationErrorKey && <GroupRequestError message={state.mutationErrorKey} />}
        </GroupForm>
      )}

      {!!state.group && !!savedTeacherIds && (
        <GroupResultPanel
          tone="success"
          title={t('admin.groups.teachers.success-title')}
          description={t('admin.groups.teachers.success-description', {
            group: state.group.name,
          })}
          details={[
            {
              label: t('groups.label'),
              value: state.group.name,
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
    </PageLayout.Root>
  )
}
