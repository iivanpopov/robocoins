import { useTranslate } from "@kanjou/react"
import { IconButton, Loader } from "@robocoins/ui"
import { createFileRoute, notFound } from "@tanstack/react-router"
import * as v from "valibot"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"

import { getStudentByIdStudentStudentIdGetQueryOptions } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { InlineError } from "#/routes/-components/inline-error"
import { Page } from "#/routes/-components/page"
import { queryClient } from "#/routes/-lib/query"
import { isNotFoundError } from "#/routes/-lib/request-error"
import { AchievementsPreview } from "#/routes/_authorized/-components/achievements-preview"
import { StudentNotFound } from "#/routes/_authorized/-components/student-not-found"
import { StudentProfile } from "#/routes/_authorized/-components/student-profile"

import { usePublicProfilePage } from "./-hooks/use-public-profile-page"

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

const PublicProfilePage = () => {
  const { state, queries, functions } = usePublicProfilePage()

  const t = useTranslate()

  return (
    <StudentProfile.Root>
      <StudentProfile.Sky />
      <Page.Header position="center">
        <IconButton onClick={functions.handleBack} title={t("history.back")}>
          <ArrowLeftBoldIcon />
        </IconButton>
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
          <AchievementsPreview.Root variant="profile">
            <AchievementsPreview.Header>
              <AchievementsPreview.Title>
                {t("achievements.preview.title")}
              </AchievementsPreview.Title>
            </AchievementsPreview.Header>
            <AchievementsPreview.Earned studentId={state.profile.id} />
          </AchievementsPreview.Root>
          <StudentProfile.Courses courseNames={state.profile.course_names} />
        </>
      )}
    </StudentProfile.Root>
  )
}

export const Route = createFileRoute("/_authorized/profile/$studentId/")({
  params: {
    parse: (params) => {
      const result = v.safeParse(StudentParamsSchema, params)
      if (!result.success) throw notFound({ routeId: "__root__" })
      return result.output
    },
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
  },
  notFoundComponent: StudentNotFound,
  component: PublicProfilePage,
})
