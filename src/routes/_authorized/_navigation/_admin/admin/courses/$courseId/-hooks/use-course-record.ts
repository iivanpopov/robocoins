import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'

export const useCourseRecord = (courseId: number) => {
  const coursesQuery = useGetCoursesCourseGet({
    query: { throwOnError: true },
  })
  const course = coursesQuery.data?.find((candidate) => candidate.id === courseId) ?? null

  return { course, coursesQuery }
}
