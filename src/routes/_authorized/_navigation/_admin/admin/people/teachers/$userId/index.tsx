import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { isForbiddenError } from '#/routes/-lib/request-error'

import { TeacherGroupRow } from '../-components/teacher-group-row'
import { TeacherUnavailable } from '../-components/teacher-unavailable'
import { useTeacherProfilePage } from '../-hooks/use-teacher-profile-page'
import { parseTeacherIdParams } from '../-lib/parse-teacher-params'

import styles from './index.module.css'

const TeacherProfilePage = () => {
  const { state, functions } = useTeacherProfilePage()

  const t = useTranslate()

  const errorMessage = isForbiddenError(state.error)
    ? t('admin.teachers.error.forbidden')
    : undefined

  return (
    <Page.Root>
      <Page.Header>
        <IconButton
          onClick={functions.handleBack}
          title={t('admin.teachers.profile.back')}
          aria-label={t('admin.teachers.profile.back')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{state.name ?? t('role.teacher')}</Page.Title>
          {!!state.profile && <Page.Description>{t('role.teacher')}</Page.Description>}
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

      {!!state.profile && (
        <>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('groups.title')}</h2>
            {!!state.groups.length && (
              <div className={styles.groups}>
                {state.groups.map((group) => (
                  <TeacherGroupRow key={group.id} group={group} />
                ))}
              </div>
            )}
            {!state.groups.length && (
              <p className={styles.groupsEmpty}>{t('admin.teachers.profile.groups.empty')}</p>
            )}
          </section>
        </>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/teachers/$userId/',
)({
  params: { parse: (params) => parseTeacherIdParams(params) },
  component: TeacherProfilePage,
})
