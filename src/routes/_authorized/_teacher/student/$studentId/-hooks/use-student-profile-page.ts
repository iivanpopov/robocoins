import { useNavigate, useParams, useSearch } from "@tanstack/react-router"

import type { GroupCardData } from "#/routes/_authorized/-components/group-card"
import { useGetCoursesCourseGet } from "#/api/hooks/useGetCoursesCourseGet"
import { useGetStudentByIdStudentStudentIdGet } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { useGetTeacherGroupsTeacherGroupsGet } from "#/api/hooks/useGetTeacherGroupsTeacherGroupsGet"
import { AVATARS } from "#/routes/-constants"
import { parseGroupSchedule } from "#/routes/-lib/parse-group-schedule"

export const useStudentProfilePage = () => {
  const navigate = useNavigate()
  const params = useParams({ from: "/_authorized/_teacher/student/$studentId/" })
  const search = useSearch({ from: "/_authorized/_teacher/student/$studentId/" })

  const studentId = params.studentId
  const fromGroupId = search.fromGroupId ?? null

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: studentId },
    },
    { query: { throwOnError: true } },
  )
  const coursesQuery = useGetCoursesCourseGet()
  const teacherGroupsQuery = useGetTeacherGroupsTeacherGroupsGet()

  const handleBack = () => {
    if (fromGroupId) {
      void navigate({ to: "/group/$groupId", params: { groupId: String(fromGroupId) } })
      return
    }
    void navigate({ to: "/group" })
  }

  const handleEdit = () => {
    void navigate({
      to: "/student/$studentId/edit",
      params: { studentId },
      search: { fromGroupId: fromGroupId ?? undefined },
    })
  }

  const handleRetry = () => {
    if (studentQuery.isError && !studentQuery.isFetching) void studentQuery.refetch()
    if (coursesQuery.isError && !coursesQuery.isFetching) void coursesQuery.refetch()
    if (teacherGroupsQuery.isError && !teacherGroupsQuery.isFetching) {
      void teacherGroupsQuery.refetch()
    }
  }

  const handleViewHistory = () => {
    const targetGroupId = fromGroupId ?? studentQuery.data?.group_ids[0]
    if (!targetGroupId) return
    void navigate({
      to: "/group/$groupId/student/$studentId/history",
      params: { groupId: targetGroupId, studentId },
    })
  }

  const profile = studentQuery.data ?? null
  const avatar = AVATARS.find((candidate) => candidate === profile?.avatar) ?? AVATARS[0]
  const avatarRing = profile?.avatar_ring ?? null
  const groupCards = (profile?.group_ids ?? []).flatMap((groupId) => {
    const group = teacherGroupsQuery.data?.find((candidate) => candidate.id === groupId)
    const course = coursesQuery.data?.find((candidate) => candidate.id === group?.course_id)
    if (!group || !course) return []
    return [
      {
        id: group.id,
        name: group.name,
        courseName: course.name,
        category: course.category,
        schedule: parseGroupSchedule(group.name),
        studentsCount: group.students_count ?? 0,
      } satisfies GroupCardData,
    ]
  })

  return {
    state: {
      fromGroupId,
      profile,
      avatar,
      avatarRing,
      groupCards,
      isGroupsPending: coursesQuery.isPending || teacherGroupsQuery.isPending,
      isGroupsError: coursesQuery.isError || teacherGroupsQuery.isError,
      isGroupsFetching: coursesQuery.isFetching || teacherGroupsQuery.isFetching,
    },
    queries: { student: studentQuery },
    functions: {
      handleBack,
      handleEdit,
      handleRetry,
      handleViewHistory,
    },
  }
}
