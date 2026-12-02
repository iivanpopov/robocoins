import { useState } from 'react'

import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'
import { ALL_COURSE_CATEGORIES, type CourseCategoryFilter } from '#/routes/-constants'

import type { CourseErrorKey } from '../-types'
import { countCoursesByCategory, filterCourses, getCourseErrorKey } from '../-utils'

export const useCoursesPage = () => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CourseCategoryFilter>(ALL_COURSE_CATEGORIES)

  const coursesQuery = useGetCoursesCourseGet({
    query: { throwOnError: true },
  })

  const handleQueryChange = (value: string) => {
    setQuery(value)
  }

  const handleCategorySelect = (nextCategory: CourseCategoryFilter) => {
    setCategory(nextCategory)
  }

  const handleRetry = () => {
    if (coursesQuery.isFetching) return
    void coursesQuery.refetch()
  }

  const courses = coursesQuery.data ?? []
  const categoryCounts = countCoursesByCategory(courses)
  const filteredCourses = filterCourses(courses, { query, category })

  let errorKey: CourseErrorKey | null = null
  if (coursesQuery.isError) {
    errorKey = getCourseErrorKey(coursesQuery.error, 'courses.error.load')
  }

  return {
    state: {
      query,
      category,
      courses: filteredCourses,
      categoryCounts,
      totalCount: courses.length,
      errorKey,
      isPending: coursesQuery.isPending,
      isError: coursesQuery.isError,
      isFetching: coursesQuery.isFetching,
    },
    queries: { courses: coursesQuery },
    functions: {
      handleQueryChange,
      handleCategorySelect,
      handleRetry,
    },
  }
}
