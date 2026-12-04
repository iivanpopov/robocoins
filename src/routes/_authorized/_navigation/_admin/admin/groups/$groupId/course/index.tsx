import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import { Button, Field, IconButton, Loader, Select } from '#/components/ui'
import { CategoryIcon } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import { GroupEmptyState, GroupForm, GroupRequestError, GroupResultPanel } from '../../-components'
import { parseGroupIdParams } from '../../-lib'
import { useGroupCoursePage } from './-hooks'

const GroupCourseRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/course/',
  })

  return <GroupCoursePage key={params.groupId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/groups/$groupId/course/',
)({
  params: { parse: (params) => parseGroupIdParams(params) },
  component: GroupCourseRoute,
})

const GroupCoursePage = () => {
  const { state, functions, features } = useGroupCoursePage()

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
          render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          title={t('admin.groups.back-to-group')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.groups.change-course.title')}</PageLayout.Title>
          <PageLayout.Description>
            {!state.group && t('admin.groups.change-course.description-empty')}
            {!!state.group &&
              t('admin.groups.change-course.description', { group: state.group.name })}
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
          icon="i-ph:users-three-bold"
          title={t('admin.groups.not-found.title')}
          description={t('admin.groups.not-found.description')}
        >
          <Button nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupEmptyState>
      )}

      {!!state.group && !state.errorMessage && !state.courses.length && (
        <GroupEmptyState
          icon="i-ph:books-bold"
          title={t('admin.groups.change-course.courses-empty-title')}
          description={t('admin.groups.change-course.courses-empty-description')}
        >
          <Button nativeButton={false} render={<Link to="/admin/courses/create" />}>
            {t('admin.courses.create.action')}
          </Button>
        </GroupEmptyState>
      )}

      {!!state.group &&
        !state.errorMessage &&
        !!state.courses.length &&
        !state.selectedCourseId && (
          <GroupForm
            onSubmit={functions.handleSubmit}
            submitLabel={t('admin.groups.change-course.action')}
            isSubmitDisabled={state.isUnchanged}
            note={t('admin.groups.change-course.note')}
          >
            <Field>
              <Field.Label htmlFor="group-change-course">{t('courses.label')}</Field.Label>
              <Select.Root
                name="courseId"
                value={features.courseField.value || null}
                onValueChange={(value) => features.courseField.handleChange(value ?? '')}
                items={courseItems}
              >
                <Select.Trigger id="group-change-course" aria-label={t('courses.label')}>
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
              {!!features.courseField.error && (
                <Field.Error>{t('admin.groups.create.course-error')}</Field.Error>
              )}
              {state.isUnchanged && (
                <Field.Description>{t('admin.groups.change-course.same')}</Field.Description>
              )}
            </Field>
          </GroupForm>
        )}

      {!!state.group && !!state.selectedCourseId && (
        <GroupResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.groups.change-course.result-description')}
          details={[
            {
              label: t('admin.groups.change-course.current'),
              value: (
                <>
                  {!!state.course && state.course.name}
                  {!state.course &&
                    !!state.group &&
                    t('admin.groups.detail.course-fallback', { id: state.group.course_id })}
                </>
              ),
            },
            {
              label: t('admin.groups.change-course.proposed'),
              value: (
                <>
                  {!!state.selectedCourse && state.selectedCourse.name}
                  {!state.selectedCourse &&
                    !!state.selectedCourseFallbackId &&
                    t('admin.groups.detail.course-fallback', {
                      id: state.selectedCourseFallbackId,
                    })}
                </>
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
          <Button variant="ghost" nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupResultPanel>
      )}
    </PageLayout.Root>
  )
}
