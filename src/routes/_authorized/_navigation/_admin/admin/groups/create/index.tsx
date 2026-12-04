import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Button, IconButton, Loader, Select } from '#/components/ui'
import { CategoryIcon } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import {
  GroupEmptyState,
  GroupForm,
  GroupRequestError,
  GroupResultPanel,
  TeacherPicker,
} from '../-components'
import { useCreateGroupPage } from './-hooks'

const CreateGroupPage = () => {
  const { state, functions, features } = useCreateGroupPage()

  const t = useTranslate()

  const courseItems = state.courseItems.map((item) => ({
    value: item.value,
    label: (
      <Select.OptionLabel icon={<CategoryIcon category={item.category} />}>
        {item.label}
      </Select.OptionLabel>
    ),
  }))

  return (
    <PageLayout.Root>
      <PageLayout.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin" />}
          title={t('navigation.groups')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.groups.create.title')}</PageLayout.Title>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.createdGroup && (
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
      {!state.createdGroup && state.isCoursesError && state.coursesErrorKey && (
        <GroupRequestError
          message={state.coursesErrorKey}
          onRetry={functions.handleRetryCourses}
          isRetrying={state.isCoursesFetching}
        />
      )}
      {!state.createdGroup &&
        !state.isCoursesPending &&
        !state.isCoursesError &&
        !state.hasCourses && (
          <GroupEmptyState
            icon="i-ph:books-bold"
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
            <features.form.AppField name="name">
              {(field) => (
                <field.Input
                  id="group-create-name"
                  label={t('groups.name')}
                  error={t('admin.groups.create.name-error')}
                  input={{
                    placeholder: t('admin.groups.create.name-placeholder'),
                    autoComplete: 'off',
                    disabled: state.isSubmitting,
                  }}
                />
              )}
            </features.form.AppField>

            <features.form.AppField name="courseId">
              {(field) => (
                <field.Select
                  id="group-create-course"
                  label={t('courses.label')}
                  error={t('admin.groups.create.course-error')}
                  placeholder={t('admin.groups.create.course-placeholder')}
                  items={courseItems}
                  isDisabled={state.isSubmitting}
                >
                  {courseItems.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                      {item.label}
                    </Select.Item>
                  ))}
                </field.Select>
              )}
            </features.form.AppField>

            <features.form.AppField name="teacherIds">
              {(field) => (
                <TeacherPicker
                  label={t('teachers.title')}
                  options={state.teacherOptions}
                  selectedIds={field.state.value}
                  onChange={(teacherIds) => field.handleChange(teacherIds)}
                  isDisabled={state.isSubmitting}
                  isPending={state.isTeachersPending}
                  isError={state.isTeachersError}
                  isRetrying={state.isTeachersFetching}
                  onRetry={functions.handleRetryTeachers}
                  isInvalid={field.state.meta.isTouched && !field.state.meta.isValid}
                />
              )}
            </features.form.AppField>

            {state.errorKey && <GroupRequestError message={state.errorKey} />}
            <features.form.AppForm>
              <features.form.ValidationSummary />
            </features.form.AppForm>
          </GroupForm>
        )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/groups/create/')({
  component: CreateGroupPage,
})
