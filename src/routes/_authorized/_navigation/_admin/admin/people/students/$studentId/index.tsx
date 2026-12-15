import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import CaretRightBoldIcon from '~icons/ph/caret-right-bold'
import CoinBoldIcon from '~icons/ph/coin-bold'
import FlameBoldIcon from '~icons/ph/flame-bold'
import KeyBoldIcon from '~icons/ph/key-bold'
import PencilSimpleBoldIcon from '~icons/ph/pencil-simple-bold'

import { getCoursesCourseGetQueryOptions } from '#/api/hooks/useGetCoursesCourseGet'
import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { IconButton, Loader, SectionHeader } from '#/components/ui'
import { LearningCard } from '#/routes/-components/learning-card'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { formatGroupSchedule } from '#/routes/-lib/parse-group-schedule'
import { queryClient } from '#/routes/-lib/query'

import { useStudentProfilePage } from './-hooks/use-student-profile-page'

import styles from './index.module.css'

const StudentParamsSchema = v.object({
  studentId: v.pipe(
    v.string(),
    v.regex(/^\d+$/),
    v.transform(Number),
    v.safeInteger(),
    v.minValue(1),
  ),
})

const StudentProfilePage = () => {
  const { state, functions } = useStudentProfilePage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton onClick={functions.handleBack} title={t('students.profile.back')}>
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title className={styles.title}>
            {state.student?.name ?? t('students.profile.title')}
          </Page.Title>
          {!!state.student && <Page.Description>{t('role.student')}</Page.Description>}
        </Page.Heading>
      </Page.Header>

      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.error}
          fallback={t('students.profile.error')}
          onRetry={functions.handleRetry}
          isRetrying={state.isRetrying}
        />
      )}
      {!!state.student && !state.isError && (
        <>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('students.profile.manage')}</h2>
            <div className={styles.actions}>
              <Link
                to="/admin/people/students/$studentId/edit"
                params={{ studentId: state.student.id }}
                className={styles.action}
              >
                <span aria-hidden="true" className={styles.actionIcon}>
                  <PencilSimpleBoldIcon />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionTitle}>{t('students.edit.title')}</span>
                  <span className={styles.actionDescription}>{t('students.edit.description')}</span>
                </span>
                <CaretRightBoldIcon />
              </Link>

              <Link
                to="/admin/people/students/$studentId/access"
                params={{ studentId: state.student.id }}
                className={styles.action}
              >
                <span aria-hidden="true" className={styles.actionIcon}>
                  <KeyBoldIcon />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionTitle}>{t('students.access.title')}</span>
                  <span className={styles.actionDescription}>
                    {t('students.access.description-empty')}
                  </span>
                </span>
                <CaretRightBoldIcon />
              </Link>

              <Link
                to="/admin/people/students/$studentId/balance"
                params={{ studentId: state.student.id }}
                className={styles.action}
              >
                <span aria-hidden="true" className={styles.actionIcon}>
                  <CoinBoldIcon />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionTitle}>{t('admin.balance.profile.link')}</span>
                  <span className={styles.actionDescription}>
                    {t('admin.balance.profile.description')}
                  </span>
                </span>
                <CaretRightBoldIcon />
              </Link>

              <Link
                to="/admin/people/students/$studentId/streak"
                params={{ studentId: state.student.id }}
                className={styles.action}
              >
                <span aria-hidden="true" className={styles.actionIcon}>
                  <FlameBoldIcon />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionTitle}>{t('admin.streak.title')}</span>
                  <span className={styles.actionDescription}>{t('admin.streak.description')}</span>
                </span>
                <CaretRightBoldIcon />
              </Link>
            </div>
          </section>

          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Title>{t('students.profile.memberships')}</SectionHeader.Title>
              <SectionHeader.Action>
                <Link
                  to="/admin/people/students/$studentId/groups"
                  params={{ studentId: state.student.id }}
                  className={styles.manageLink}
                >
                  <span>{t('students.profile.memberships.manage')}</span>
                  <CaretRightBoldIcon />
                </Link>
              </SectionHeader.Action>
            </SectionHeader.Root>
            {!!state.memberships.length && (
              <div className={styles.memberships}>
                {state.memberships.map((group) => (
                  <LearningCard.Root key={group.id} render={<article />}>
                    <LearningCard.Row>
                      <LearningCard.Icon category={group.category} />
                      <LearningCard.Content>
                        <LearningCard.Title>{group.courseName}</LearningCard.Title>
                        <LearningCard.Description>
                          {formatGroupSchedule(group.name, t)}
                        </LearningCard.Description>
                      </LearningCard.Content>
                    </LearningCard.Row>
                  </LearningCard.Root>
                ))}
              </div>
            )}
            {!state.memberships.length && (
              <p className={styles.empty}>{t('students.groups.empty')}</p>
            )}
          </section>
        </>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/students/$studentId/',
)({
  params: {
    parse: (params) => {
      const result = v.safeParse(StudentParamsSchema, params)
      if (!result.success) throw notFound()
      return result.output
    },
  },
  loader: async (props) => {
    await Promise.all([
      queryClient.query(getCoursesCourseGetQueryOptions()).catch(() => undefined),
      queryClient
        .query(
          getStudentByIdStudentStudentIdGetQueryOptions({
            path: { student_id: props.params.studentId },
          }),
        )
        .catch(() => undefined),
    ])
  },
  component: StudentProfilePage,
})
