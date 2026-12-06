import { useParams } from '@tanstack/react-router'

import { useGetGroupsByCourseIdGroupCourseCourseIdGet } from '#/api/hooks/useGetGroupsByCourseIdGroupCourseCourseIdGet'

import { useCourseRecord } from './use-course-record'

export const useCourseDetailsPage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/',
  })

  const courseId = params.courseId
  const courseData = useCourseRecord(courseId)

  const groupsQuery = useGetGroupsByCourseIdGroupCourseCourseIdGet(
    { path: { course_id: courseId } },
    { query: { enabled: !!courseData.course } },
  )

  const handleRetryCourses = () => {
    if (courseData.coursesQuery.isFetching) return
    void courseData.coursesQuery.refetch()
  }

  const handleRetryGroups = () => {
    if (!courseData.course || groupsQuery.isFetching) return
    void groupsQuery.refetch()
  }

  const groups = groupsQuery.data ?? courseData.course?.groups ?? []
  const groupsCount = groupsQuery.data?.length ?? courseData.course?.groups_count ?? groups.length

  const isCoursesPending = courseData.coursesQuery.isPending
  const isCoursesError = courseData.coursesQuery.isError
  const isNotFound = courseData.coursesQuery.isSuccess && !courseData.course
  const isGroupsPending = !!courseData.course && groupsQuery.isPending && !groups.length
  const isGroupsError = groupsQuery.isError
  const isGroupsFetching = groupsQuery.isFetching
  const isCoursesFetching = courseData.coursesQuery.isFetching

  return {
    state: {
      courseId,
      course: courseData.course,
      groups,
      groupsCount,
      isCoursesPending,
      isCoursesError,
      isCoursesFetching,
      isNotFound,
      isGroupsPending,
      isGroupsError,
      isGroupsFetching,
    },
    queries: {
      courses: courseData.coursesQuery,
      groups: groupsQuery,
    },
    functions: {
      handleRetryCourses,
      handleRetryGroups,
    },
  }
}
