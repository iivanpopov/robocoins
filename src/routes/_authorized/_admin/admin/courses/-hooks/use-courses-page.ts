import { useState } from "react"

import type { CourseCategoryFilter } from "#/routes/-constants"
import { useGetCoursesCourseGet } from "#/api/hooks/useGetCoursesCourseGet"
import { ALL_COURSE_CATEGORIES } from "#/routes/-constants"

import { countCoursesByCategory } from "../-lib/count-courses-by-category"
import { filterCourses } from "../-lib/filter-courses"

export const useCoursesPage = () => {
  const [query, setQuery] = useState("")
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

  return {
    state: {
      query,
      category,
      courses: filteredCourses,
      categoryCounts,
      totalCount: courses.length,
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
