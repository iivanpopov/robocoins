import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import { IconButton, Loader } from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import { TeacherGroupRow, TeacherRequestError, TeacherUnavailable } from '../-components'
import { useTeacherProfilePage } from '../-hooks'
import { parseTeacherIdParams } from '../-lib'

import styles from './index.module.css'

const TeacherProfilePage = () => {
  const { state, functions } = useTeacherProfilePage()

  const t = useTranslate()

  return (
    <PageLayout.Root hasBottomSpace>
      <PageLayout.Header>
        <IconButton
          onClick={functions.handleBack}
          title={t('admin.teachers.profile.back')}
          aria-label={t('admin.teachers.profile.back')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{state.name ?? t('role.teacher')}</PageLayout.Title>
          {state.profile && <PageLayout.Description>{t('role.teacher')}</PageLayout.Description>}
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.notFound && (
        <TeacherRequestError
          status={state.errorStatus}
          message={t('admin.teachers.profile.error')}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      <TeacherUnavailable
        isNotFound={state.notFound}
        isNotTeacher={state.notTeacher}
        isMismatch={state.isMismatch}
      />

      {state.profile && (
        <>
          <section className={styles.section}>
            <h2 className={styles['section-title']}>{t('groups.title')}</h2>
            {!!state.groups.length && (
              <div className={styles.groups}>
                {state.groups.map((group) => (
                  <TeacherGroupRow key={group.id} group={group} />
                ))}
              </div>
            )}
            {!state.groups.length && (
              <p className={styles['groups-empty']}>{t('admin.teachers.profile.groups.empty')}</p>
            )}
          </section>
        </>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/teachers/$userId/',
)({
  params: { parse: (params) => parseTeacherIdParams(params) },
  component: TeacherProfilePage,
})
