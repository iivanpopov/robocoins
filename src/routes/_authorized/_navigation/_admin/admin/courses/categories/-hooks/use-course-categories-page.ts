import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'

import { summarizeCategories } from '../../-lib/summarize-categories'

export const useCourseCategoriesPage = () => {
  const coursesQuery = useGetCoursesCourseGet({
    query: { throwOnError: true },
  })

  const handleRetry = () => {
    if (coursesQuery.isFetching) return
    void coursesQuery.refetch()
  }

  const courses = coursesQuery.data ?? []
  const summaries = summarizeCategories(courses)

  return {
    state: {
      summaries,
      isPending: coursesQuery.isPending,
      isError: coursesQuery.isError,
      isFetching: coursesQuery.isFetching,
    },
    queries: { courses: coursesQuery },
    functions: { handleRetry },
  }
}
