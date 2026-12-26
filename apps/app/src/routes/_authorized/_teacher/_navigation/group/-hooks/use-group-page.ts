import { useState } from "react"

import type { CourseCategoryFilter } from "#/routes/-constants"
import { useGetCoursesCourseGet } from "#/api/hooks/useGetCoursesCourseGet"
import { useGetTeacherGroupsTeacherGroupsGet } from "#/api/hooks/useGetTeacherGroupsTeacherGroupsGet"
import { ALL_COURSE_CATEGORIES } from "#/routes/-constants"
import { parseGroupSchedule } from "#/routes/-lib/parse-group-schedule"

import { isGroupScheduleActive } from "../-lib/is-group-schedule-active"

export const useGroupPage = () => {
  const [selectedTheme, setSelectedTheme] = useState<CourseCategoryFilter>(ALL_COURSE_CATEGORIES)

  // oxlint-disable-next-line react/hook-use-state
  const [now] = useState(() => new Date())

  const coursesQuery = useGetCoursesCourseGet({
    query: { throwOnError: true },
  })
  const teacherGroupsQuery = useGetTeacherGroupsTeacherGroupsGet({
    query: { throwOnError: true },
  })

  const handleThemeSelect = (theme: CourseCategoryFilter) => {
    setSelectedTheme(theme)
  }

  const handleRetry = () => {
    if (coursesQuery.isError && !coursesQuery.isFetching) void coursesQuery.refetch()
    if (teacherGroupsQuery.isError && !teacherGroupsQuery.isFetching) {
      void teacherGroupsQuery.refetch()
    }
  }

  const groups = (teacherGroupsQuery.data ?? []).flatMap((group) => {
    const course = coursesQuery.data?.find((item) => item.id === group.course_id)
    if (!course) return []
    const schedule = parseGroupSchedule(group.name)

    return [
      {
        ...group,
        schedule,
        isActive: isGroupScheduleActive(schedule, now),
        course_name: course.name,
        category: course.category,
        students_count: group.students_count ?? 0,
      },
    ]
  })
  const categories = [...new Set(groups.map((group) => group.category))]
  const filteredGroups = groups
    .filter((group) => {
      if (selectedTheme === ALL_COURSE_CATEGORIES) return true
      return group.category === selectedTheme
    })
    .toSorted((first, second) => Number(second.isActive) - Number(first.isActive))

  return {
    state: {
      groups: filteredGroups,
      hasMultipleActiveGroups: filteredGroups.filter((group) => group.isActive).length > 1,
      categories,
      selectedTheme,
      allGroupsCount: groups.length,
      isPending: coursesQuery.isPending || teacherGroupsQuery.isPending,
      isError: coursesQuery.isError || teacherGroupsQuery.isError,
      isRetrying: coursesQuery.isFetching || teacherGroupsQuery.isFetching,
    },
    queries: { courses: coursesQuery, teacherGroups: teacherGroupsQuery },
    functions: { handleThemeSelect, handleRetry },
  }
}
