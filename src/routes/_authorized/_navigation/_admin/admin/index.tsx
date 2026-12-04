import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { CourseCategory } from '#/api/types'
import { Button, Combobox, IconButton, InputGroup, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import { AdminGroupRow } from './-components'
import { GROUP_FILTER_ALL } from './-constants'
import { useAdminGroupsPage } from './-hooks'

import styles from './index.module.css'

const AdminGroupsPage = () => {
  const { state, functions } = useAdminGroupsPage()

  const t = useTranslate()

  return (
    <PageLayout.Root>
      <PageLayout.Header>
        <PageLayout.Heading>
          <PageLayout.Title>{t('groups.title')}</PageLayout.Title>
        </PageLayout.Heading>
        <PageLayout.Actions>
          <Button nativeButton={false} render={<Link to="/admin/groups/create" />}>
            <span aria-hidden="true" className="i-ph:plus-bold" />
            {t('admin.learning.create')}
          </Button>
        </PageLayout.Actions>
      </PageLayout.Header>

      <div className={styles.controls}>
        <div className={styles.searchRow}>
          <InputGroup.Root>
            <InputGroup.Addon aria-hidden="true">
              <span className="i-ph:magnifying-glass-bold" />
            </InputGroup.Addon>
            <InputGroup.Input
              type="search"
              value={state.query}
              onChange={(event) => functions.handleQueryChange(event.target.value)}
              placeholder={t('admin.groups.search.placeholder')}
              aria-label={t('groups.search.label')}
              autoComplete="off"
            />
          </InputGroup.Root>
          <IconButton
            aria-label={t('filters.toggle')}
            title={t('filters.toggle')}
            aria-expanded={state.isFiltersOpen}
            aria-pressed={state.isFiltersOpen}
            onClick={functions.handleFiltersToggle}
          >
            <span aria-hidden="true" className="i-ph:funnel-bold" />
          </IconButton>
        </div>
        {state.isFiltersOpen && (
          <div className={styles.filters}>
            <Combobox.Root
              value={state.courseFilter}
              onValueChange={(value) => functions.handleCourseFilterChange(value ?? '')}
            >
              <Combobox.Input
                placeholder={t('filters.all-courses')}
                aria-label={t('filters.course')}
              />
              <Combobox.Content>
                <Combobox.List>
                  <Combobox.Item value={GROUP_FILTER_ALL}>{t('filters.all-courses')}</Combobox.Item>
                  {state.courses.map((course) => (
                    <Combobox.Item key={course.id} value={String(course.id)}>
                      {course.name}
                    </Combobox.Item>
                  ))}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
            <Combobox.Root
              value={state.categoryFilter}
              onValueChange={(value) => functions.handleCategoryFilterChange(value ?? '')}
            >
              <Combobox.Input
                placeholder={t('filters.all-categories')}
                aria-label={t('filters.category')}
              />
              <Combobox.Content>
                <Combobox.List>
                  <Combobox.Item value={GROUP_FILTER_ALL}>
                    {t('filters.all-categories')}
                  </Combobox.Item>
                  {Object.values(CourseCategory).map((category) => (
                    <Combobox.Item key={category} value={category}>
                      {t('course.category', { category })}
                    </Combobox.Item>
                  ))}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
            <Combobox.Root
              value={state.teacherFilter}
              onValueChange={(value) => functions.handleTeacherFilterChange(value ?? '')}
            >
              <Combobox.Input
                placeholder={t('filters.all-teachers')}
                aria-label={t('filters.teacher')}
              />
              <Combobox.Content>
                <Combobox.List>
                  <Combobox.Item value={GROUP_FILTER_ALL}>
                    {t('filters.all-teachers')}
                  </Combobox.Item>
                  {state.teacherOptions.map((teacher) => (
                    <Combobox.Item key={teacher.userId} value={String(teacher.userId)}>
                      {teacher.name ?? t('admin.groups.teacher-unknown', { id: teacher.userId })}
                    </Combobox.Item>
                  ))}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
          </div>
        )}
        {state.hasFilters && (
          <div className={styles.summary}>
            <Button type="button" variant="link" onClick={functions.handleClearFilters}>
              {t('filters.clear')}
            </Button>
          </div>
        )}
      </div>

      {state.isPending && <Loader grow />}
      {state.isError && (
        <div className={styles.error}>
          <InlineError onRetry={functions.handleRetry} isRetrying={state.isFetching}>
            {t(state.errorMessage)}
          </InlineError>
          {state.errorMessage === 'error.session' && (
            <Button
              variant="link"
              nativeButton={false}
              render={<Link to="/login" />}
              className={styles.login}
            >
              <span aria-hidden="true" className="i-ph:sign-in-bold" />
              {t('action.enter.title')}
            </Button>
          )}
        </div>
      )}
      {!state.isPending && !state.isError && !state.totalCount && (
        <div className={styles.empty}>
          <span aria-hidden="true" className="i-ph:users-three-bold" />
          <p>{t('groups.empty')}</p>
          <Button nativeButton={false} render={<Link to="/admin/groups/create" />}>
            {t('admin.groups.create-first')}
          </Button>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.totalCount && !state.foundCount && (
        <div className={styles.empty}>
          <span aria-hidden="true" className="i-ph:magnifying-glass-bold" />
          <p>{t('groups.empty-filtered')}</p>
          <Button type="button" variant="ghost" onClick={functions.handleClearFilters}>
            {t('filters.clear')}
          </Button>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.foundCount && (
        <div className={styles.groups}>
          {state.groups.map((group) => (
            <AdminGroupRow key={group.id} group={group} />
          ))}
        </div>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/')({
  component: AdminGroupsPage,
})
