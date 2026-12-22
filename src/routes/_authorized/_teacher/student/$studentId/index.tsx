import { useTranslate } from "@kanjou/react"
import { createFileRoute, notFound } from "@tanstack/react-router"
import * as v from "valibot"

import ArrowLeftBoldIcon from "~icons/ph/arrow-left-bold"
import PencilSimpleBoldIcon from "~icons/ph/pencil-simple-bold"

import { getCoursesCourseGetQueryOptions } from "#/api/hooks/useGetCoursesCourseGet"
import { getStudentByIdStudentStudentIdGetQueryOptions } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { getTeacherGroupsTeacherGroupsGetQueryOptions } from "#/api/hooks/useGetTeacherGroupsTeacherGroupsGet"
import { Button, IconButton, Loader } from "#/components/ui"
import { InlineError } from "#/routes/-components/inline-error"
import { Page } from "#/routes/-components/page"
import { queryClient } from "#/routes/-lib/query"
import { isNotFoundError } from "#/routes/-lib/request-error"
import { AchievementsPreview } from "#/routes/_authorized/-components/achievements-preview"
import { GroupCard } from "#/routes/_authorized/-components/group-card"
import { StudentNotFound } from "#/routes/_authorized/-components/student-not-found"
import { StudentProfile } from "#/routes/_authorized/-components/student-profile"

import { RecentTransactions } from "./-components/recent-transactions"
import { useStudentProfilePage } from "./-hooks/use-student-profile-page"

import styles from "./index.module.css"

const StudentParamsSchema = v.object({
  studentId: v.pipe(
    v.string(),
    v.regex(/^\d+$/),
    v.transform(Number),
    v.safeInteger(),
    v.minValue(1),
  ),
})

const ProfileSearchSchema = v.object({
  fromGroupId: v.optional(v.pipe(v.number(), v.safeInteger(), v.minValue(1))),
})

const StudentProfilePage = () => {
  const { state, queries, functions } = useStudentProfilePage()

  const t = useTranslate()

  return (
    <StudentProfile.Root>
      <StudentProfile.Sky />
      <Page.Header position="center">
        <IconButton onClick={functions.handleBack} title={t("history.back")}>
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Actions>
          <Button variant="ghost" onClick={functions.handleEdit}>
            <PencilSimpleBoldIcon />
            {t("student.profile.edit")}
          </Button>
        </Page.Actions>
      </Page.Header>
      {queries.student.isPending && <Loader grow className={styles.loader} />}
      {queries.student.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={queries.student.isFetching}>
          {t("group.error")}
        </InlineError>
      )}
      {!!state.profile && (
        <>
          <StudentProfile.Identity
            name={state.profile.name}
            avatar={state.avatar}
            avatarRing={state.avatarRing}
          />
          <StudentProfile.Balance balance={state.profile.balance} />
          <RecentTransactions
            studentId={state.profile.id}
            studentName={state.profile.name}
            groupId={state.fromGroupId}
            isEnabled
            onViewAll={functions.handleViewHistory}
          />
          <AchievementsPreview.Root variant="profile">
            <AchievementsPreview.Header>
              <AchievementsPreview.Title>
                {t("achievements.preview.title")}
              </AchievementsPreview.Title>
            </AchievementsPreview.Header>
            <AchievementsPreview.Collection studentId={state.profile.id} />
          </AchievementsPreview.Root>
          <section className={styles.section}>
            <h2 className={styles.title}>{t("groups.title")}</h2>
            {state.isGroupsPending && <Loader />}
            {state.isGroupsError && (
              <InlineError onRetry={functions.handleRetry} isRetrying={state.isGroupsFetching}>
                {t("group.error")}
              </InlineError>
            )}
            {!!state.groupCards.length && (
              <div className={styles.groupList}>
                {state.groupCards.map((group) => (
                  <GroupCard key={group.id} group={group} />
                ))}
              </div>
            )}
            {!state.isGroupsPending && !state.isGroupsError && !state.groupCards.length && (
              <p className={styles.empty}>{t("profile.groups.empty")}</p>
            )}
          </section>
        </>
      )}
    </StudentProfile.Root>
  )
}

export const Route = createFileRoute("/_authorized/_teacher/student/$studentId/")({
  params: {
    parse: (params) => {
      const result = v.safeParse(StudentParamsSchema, params)
      if (!result.success) throw notFound({ routeId: "__root__" })
      return result.output
    },
  },
  validateSearch: (search) => {
    const result = v.safeParse(ProfileSearchSchema, search)
    return result.success ? result.output : {}
  },
  loader: async ({ params }) => {
    const student = await queryClient
      .query(
        getStudentByIdStudentStudentIdGetQueryOptions({
          path: { student_id: params.studentId },
        }),
      )
      .catch((error: unknown) => {
        if (isNotFoundError(error)) throw notFound({ data: error })
        throw error
      })
    if (!student) throw notFound()

    const [groups] = await Promise.all([
      queryClient.query(getTeacherGroupsTeacherGroupsGetQueryOptions()),
      queryClient.query(getCoursesCourseGetQueryOptions()).catch(() => undefined),
    ])
    const isStudentAccessible = student.group_ids.some((groupId) =>
      groups.some((group) => group.id === groupId),
    )
    if (!isStudentAccessible) throw notFound()
  },
  notFoundComponent: StudentNotFound,
  component: StudentProfilePage,
})
