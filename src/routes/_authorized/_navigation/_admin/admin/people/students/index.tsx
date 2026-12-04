import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Button, Combobox, IconButton, InputGroup, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { PageLayout } from '#/routes/-components/page-layout'

import { ApiErrorNotice } from '../../-components'
import { GROUP_FILTER_ALL } from '../../-constants'
import { StudentRow } from './-components'
import { useStudentsPage } from './-hooks'

import styles from './index.module.css'

const StudentsPage = () => {
  const { state, functions } = useStudentsPage()

  const t = useTranslate()

  return (
    <PageLayout.Root>
      <PageLayout.Header className={styles.header}>
        <PageLayout.Heading>
          <PageLayout.Title>{t('students.title')}</PageLayout.Title>
        </PageLayout.Heading>
        <PageLayout.Actions>
          <Button nativeButton={false} render={<Link to="/admin/people/students/register" />}>
            <span aria-hidden="true" className="i-ph:plus-bold" />
            {t('students.register.action')}
          </Button>
        </PageLayout.Actions>
      </PageLayout.Header>

      <div className={styles.controls}>
        <div className={styles.searchRow}>
          <InputGroup.Root>
            <InputGroup.Addon align="inline-start">
              <span aria-hidden="true" className="i-ph:magnifying-glass-bold" />
            </InputGroup.Addon>
            <InputGroup.Input
              type="search"
              value={state.search}
              placeholder={t('students.search.placeholder')}
              aria-label={t('students.search.placeholder')}
              onChange={(event) => functions.handleSearchChange(event.target.value)}
            />
            {!!state.search && (
              <InputGroup.Addon align="inline-end">
                <InputGroup.Button
                  onClick={functions.handleClearSearch}
                  aria-label={t('action.clear-search.title')}
                  title={t('action.clear-search.title')}
                >
                  <span aria-hidden="true" className="i-ph:x-bold" />
                </InputGroup.Button>
              </InputGroup.Addon>
            )}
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
              value={state.selectedCategory}
              onValueChange={(value) => functions.handleCategorySelect(value ?? '')}
            >
              <Combobox.Input
                placeholder={t('filters.all-categories')}
                aria-label={t('students.filters.category')}
              />
              <Combobox.Content>
                <Combobox.List>
                  <Combobox.Item value={GROUP_FILTER_ALL}>
                    {t('filters.all-categories')}
                  </Combobox.Item>
                  {state.categories.map((category) => (
                    <Combobox.Item key={category} value={category}>
                      {t('course.category', { category })}
                    </Combobox.Item>
                  ))}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
            <Combobox.Root
              value={String(state.selectedCourseId ?? GROUP_FILTER_ALL)}
              onValueChange={(value) => functions.handleCourseSelect(value ?? '')}
            >
              <Combobox.Input
                placeholder={t('filters.all-courses')}
                aria-label={t('courses.title')}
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
              value={String(state.selectedGroupId ?? GROUP_FILTER_ALL)}
              onValueChange={(value) => functions.handleGroupSelect(value ?? '')}
            >
              <Combobox.Input
                placeholder={t('filters.all-groups')}
                aria-label={t('groups.title')}
              />
              <Combobox.Content>
                <Combobox.List>
                  <Combobox.Item value={GROUP_FILTER_ALL}>{t('filters.all-groups')}</Combobox.Item>
                  {state.groupsForSelect.map((group) => (
                    <Combobox.Item key={group.id} value={String(group.id)}>
                      {group.name}
                    </Combobox.Item>
                  ))}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
          </div>
        )}
      </div>

      {state.isPending && <Loader grow />}
      {state.isError && (
        <ApiErrorNotice
          kind={state.errorKind}
          fallback={t('students.error.load')}
          onRetry={functions.handleRetry}
          isRetrying={state.isRetrying}
          onLogin={functions.handleLogin}
        />
      )}
      {!state.isPending && !state.isError && !state.allCount && (
        <div className={styles.empty}>
          <span aria-hidden="true" className={cn('i-ph:users-three-bold', styles.emptyIcon)} />
          <p>{t('students.empty')}</p>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.allCount && !state.students.length && (
        <div className={styles.empty}>
          <span aria-hidden="true" className={cn('i-ph:magnifying-glass-bold', styles.emptyIcon)} />
          <p>{t('students.empty-filtered')}</p>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.students.length && (
        <div className={styles.list}>
          {state.students.map((student) => (
            <StudentRow key={student.id} student={student} />
          ))}
        </div>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/people/students/')({
  component: StudentsPage,
})
