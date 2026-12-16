import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import PlusBoldIcon from '~icons/ph/plus-bold'
import UsersThreeBoldIcon from '~icons/ph/users-three-bold'

import { Button, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { isForbiddenError } from '#/routes/-lib/request-error'

import { TeacherRow } from './-components/teacher-row'
import { TeacherSearch } from './-components/teacher-search'
import { useTeachersPage } from './-hooks/use-teachers-page'

import styles from './index.module.css'

const TeachersPage = () => {
  const { state, queries, functions } = useTeachersPage()

  const t = useTranslate()

  const errorMessage = isForbiddenError(queries.users.error)
    ? t('admin.teachers.error.forbidden')
    : undefined

  return (
    <Page.Root>
      <Page.Header className={styles.header}>
        <Page.Heading>
          <Page.Title>{t('teachers.title')}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <Button type="button" onClick={functions.handleRegister}>
            <PlusBoldIcon />
            {t('action.register')}
          </Button>
        </Page.Actions>
      </Page.Header>

      <TeacherSearch
        searchQuery={state.searchQuery}
        onSearchChange={functions.handleSearchChange}
      />

      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={queries.users.error}
          fallback={t('admin.teachers.error')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isRetrying}
        />
      )}
      {state.isReady && !state.teachers.length && (
        <div className={styles.empty}>
          <UsersThreeBoldIcon />
          <p>
            {state.hasSearch && t('admin.teachers.search.empty')}
            {!state.hasSearch && t('teachers.empty')}
          </p>
        </div>
      )}
      {state.isReady && !!state.teachers.length && (
        <div className={styles.list}>
          {state.teachers.map((teacher) => (
            <TeacherRow key={teacher.userId} teacher={teacher} />
          ))}
        </div>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/people/teachers/')({
  component: TeachersPage,
})
