import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import BooksBoldIcon from '~icons/ph/books-bold'

import { Button, Field, IconButton, Input, Loader, Select } from '#/components/ui'
import { CategoryIcon } from '#/routes/-components/category-icon'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { getHttpStatus, isForbiddenError } from '#/routes/-lib/request-error'

import { GroupEmptyState } from '../-components/group-empty-state'
import { GroupForm } from '../-components/group-form'
import { GroupResultPanel } from '../-components/group-result-panel'
import { TeacherPicker } from '../-components/teacher-picker'

import { useCreateGroupPage } from './-hooks/use-create-group-page'

const CreateGroupPage = () => {
  const { state, queries, mutations, functions, features } = useCreateGroupPage()

  const t = useTranslate()

  const coursesErrorMessage = isForbiddenError(queries.courses.error)
    ? t('admin.groups.error.forbidden')
    : undefined
  const createErrorStatus = getHttpStatus(mutations.createGroup.error)
  let createErrorMessage: string | undefined
  if (createErrorStatus === 403) createErrorMessage = t('admin.groups.error.forbidden')
  if (createErrorStatus === 422) createErrorMessage = t('admin.groups.create.error.validation')

  const courseItems = state.courseItems.map((item) => ({
    value: item.value,
    label: (
      <Select.OptionLabel icon={<CategoryIcon category={item.category} />}>
        {item.label}
      </Select.OptionLabel>
    ),
  }))

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin" />}
          title={t('navigation.groups')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.groups.create.title')}</Page.Title>
        </Page.Heading>
      </Page.Header>
      {!!state.createdGroup && (
        <GroupResultPanel
          tone="success"
          title={t('admin.groups.create.success-title')}
          description={t('admin.groups.create.success-description', {
            group: state.createdGroup.name,
            course:
              state.createdCourse?.name ??
              t('admin.groups.detail.course-fallback', {
                id: state.createdGroup.course_id,
              }),
          })}
          details={[
            {
              label: t('groups.name'),
              value: state.createdGroup.name,
            },
            {
              label: t('courses.label'),
              value:
                state.createdCourse?.name ??
                t('admin.groups.detail.course-fallback', {
                  id: state.createdGroup.course_id,
                }),
            },
          ]}
        >
          <Button
            nativeButton={false}
            render={
              <Link to="/admin/groups/$groupId" params={{ groupId: state.createdGroup.id }} />
            }
          >
            {t('admin.groups.create.open')}
          </Button>
          <Button type="button" variant="ghost" onClick={functions.handleCreateAnother}>
            {t('action.create-another')}
          </Button>
          <Button variant="link" nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupResultPanel>
      )}

      {!state.createdGroup && state.isCoursesPending && <Loader grow />}
      {!state.createdGroup && state.isCoursesError && (
        <RequestError
          error={queries.courses.error}
          fallback={t('admin.groups.detail.error')}
          message={coursesErrorMessage}
          onRetry={functions.handleRetryCourses}
          isRetrying={state.isCoursesFetching}
        />
      )}
      {!state.createdGroup &&
        !state.isCoursesPending &&
        !state.isCoursesError &&
        !state.hasCourses && (
          <GroupEmptyState
            icon={BooksBoldIcon}
            title={t('admin.groups.create.courses-empty-title')}
            description={t('admin.groups.create.courses-empty-description')}
          >
            <Button nativeButton={false} render={<Link to="/admin/courses/create" />}>
              {t('admin.courses.create.action')}
            </Button>
          </GroupEmptyState>
        )}
      {!state.createdGroup &&
        !state.isCoursesPending &&
        !state.isCoursesError &&
        state.hasCourses && (
          <GroupForm
            onSubmit={functions.handleSubmit}
            submitLabel={t('admin.groups.create.submit')}
            isSubmitting={state.isSubmitting}
          >
            <Field.Root data-invalid={!!features.form.errors.name || undefined}>
              <Field.Label htmlFor="group-create-name">{t('groups.name')}</Field.Label>
              <Input
                id="group-create-name"
                placeholder={t('admin.groups.create.name-placeholder')}
                autoComplete="off"
                disabled={state.isSubmitting}
                value={features.form.values.name}
                onChange={(event) => features.form.handleChange('name', event.currentTarget.value)}
                aria-invalid={!!features.form.errors.name}
              />
              {!!features.form.errors.name && (
                <Field.Error>{t('admin.groups.create.name-error')}</Field.Error>
              )}
            </Field.Root>

            <Field.Root data-invalid={!!features.form.errors.courseId || undefined}>
              <Field.Label htmlFor="group-create-course">{t('courses.label')}</Field.Label>
              <Select.Root
                id="group-create-course"
                value={features.form.values.courseId}
                onValueChange={(value) => features.form.handleChange('courseId', value ?? '')}
                disabled={state.isSubmitting}
                items={courseItems}
              >
                <Select.Trigger>
                  <Select.Value placeholder={t('admin.groups.create.course-placeholder')} />
                </Select.Trigger>
                <Select.Content>
                  {courseItems.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                      {item.label}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
              {!!features.form.errors.courseId && (
                <Field.Error>{t('admin.groups.create.course-error')}</Field.Error>
              )}
            </Field.Root>

            <TeacherPicker
              label={t('teachers.title')}
              options={state.teacherOptions}
              selectedIds={features.form.values.teacherIds}
              onChange={(teacherIds) => features.form.handleChange('teacherIds', teacherIds)}
              isDisabled={state.isSubmitting}
              isPending={state.isTeachersPending}
              isError={state.isTeachersError}
              isRetrying={state.isTeachersFetching}
              onRetry={functions.handleRetryTeachers}
              isInvalid={!!features.form.errors.teacherIds}
            />

            {mutations.createGroup.isError && (
              <RequestError
                error={mutations.createGroup.error}
                fallback={t('admin.groups.create.error')}
                message={createErrorMessage}
              />
            )}
          </GroupForm>
        )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/groups/create/')({
  component: CreateGroupPage,
})
