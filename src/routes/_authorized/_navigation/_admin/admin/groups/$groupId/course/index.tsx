import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import BooksBoldIcon from '~icons/ph/books-bold'
import UsersThreeBoldIcon from '~icons/ph/users-three-bold'

import { Button, Field, IconButton, Loader, Select } from '#/components/ui'
import { CategoryIcon } from '#/routes/-components/category-icon'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { formatGroupSchedule } from '#/routes/-lib/parse-group-schedule'
import { isForbiddenError } from '#/routes/-lib/request-error'

import { GroupEmptyState } from '../../-components/group-empty-state'
import { GroupForm } from '../../-components/group-form'
import { GroupResultPanel } from '../../-components/group-result-panel'
import { parseGroupIdParams } from '../../-lib/parse-group-params'

import { useGroupCoursePage } from './-hooks/use-group-course-page'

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

  const errorMessage = isForbiddenError(state.error) ? t('admin.groups.error.forbidden') : undefined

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
          render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          title={t('admin.groups.back-to-group')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.groups.change-course.title')}</Page.Title>
          <Page.Description>
            {!state.group && t('admin.groups.change-course.description-empty')}
            {!!state.group &&
              t('admin.groups.change-course.description', {
                group: formatGroupSchedule(state.group.name, t),
              })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.error}
          fallback={t('admin.groups.detail.error')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <GroupEmptyState
          icon={UsersThreeBoldIcon}
          title={t('admin.groups.not-found.title')}
          description={t('admin.groups.not-found.description')}
        >
          <Button nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupEmptyState>
      )}

      {!!state.group && !state.isError && !state.courses.length && (
        <GroupEmptyState
          icon={BooksBoldIcon}
          title={t('admin.groups.change-course.courses-empty-title')}
          description={t('admin.groups.change-course.courses-empty-description')}
        >
          <Button nativeButton={false} render={<Link to="/admin/courses/create" />}>
            {t('admin.courses.create.action')}
          </Button>
        </GroupEmptyState>
      )}

      {!!state.group && !state.isError && !!state.courses.length && !state.selectedCourseId && (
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
              value={features.form.values.courseId || null}
              onValueChange={(value) => features.form.handleChange('courseId', value ?? '')}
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
            {!!features.form.errors.courseId && (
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
    </Page.Root>
  )
}
