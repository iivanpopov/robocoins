import { useNavigate, useParams } from '@tanstack/react-router'

import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'
import { useGetStudentByIdStudentStudentIdGet } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { UKRAINIAN_LOCALE } from '#/routes/-constants'

import { combineCourseGroups, getApiErrorKind } from '../../-utils'

export const useStudentProfilePage = () => {
  const navigate = useNavigate()
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/students/$studentId/',
  })

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: params.studentId },
    },
    { query: { throwOnError: true } },
  )
  const coursesQuery = useGetCoursesCourseGet()

  const handleBack = () => {
    void navigate({ to: '/admin/people/students' })
  }

  const handleRetry = () => {
    if (!studentQuery.isFetching) void studentQuery.refetch()
    if (coursesQuery.isError && !coursesQuery.isFetching) void coursesQuery.refetch()
  }

  const handleLogin = () => {
    window.location.assign('/login')
  }

  const student = studentQuery.data ?? null
  const groups = combineCourseGroups(coursesQuery.data)
  const memberships = student
    ? groups
        .filter((group) => student.group_ids.includes(group.id))
        .toSorted((first, second) =>
          first.courseName.localeCompare(second.courseName, UKRAINIAN_LOCALE),
        )
    : []
  const error = studentQuery.error ?? coursesQuery.error ?? null

  return {
    state: {
      student,
      memberships,
      errorKind: getApiErrorKind(error),
      isPending: studentQuery.isPending || coursesQuery.isPending,
      isError: studentQuery.isError || coursesQuery.isError,
      isRetrying: studentQuery.isFetching || coursesQuery.isFetching,
    },
    queries: { student: studentQuery, courses: coursesQuery },
    functions: { handleBack, handleRetry, handleLogin },
  }
}
