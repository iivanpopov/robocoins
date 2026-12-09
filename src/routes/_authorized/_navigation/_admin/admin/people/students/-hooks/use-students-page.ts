import { useState } from 'react'

import { useGetAllStudentsStudentGet } from '#/api/hooks/useGetAllStudentsStudentGet'
import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'
import { type CourseCategoryKey } from '#/api/types'
import { useDisclosure } from '#/hooks/use-disclosure'
import { UKRAINIAN_LOCALE } from '#/routes/-constants/constants'

import type { StudentRowData } from '../-components/student-row'
import { combineCourseGroups } from '../-lib/combine-course-groups'
import { getStudentCourseNames } from '../-lib/get-student-course-names'
import { GROUP_FILTER_ALL } from '../../../-constants/constants'

export const useStudentsPage = () => {
  const [search, setSearch] = useState('')
  const filters = useDisclosure()
  const [selectedCategory, setSelectedCategory] = useState<CourseCategoryKey | 'all'>('all')
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null)
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null)

  const studentsQuery = useGetAllStudentsStudentGet({
    query: { throwOnError: true },
  })
  const coursesQuery = useGetCoursesCourseGet()

  const handleSearchChange = (value: string) => {
    setSearch(value)
  }

  const handleClearSearch = () => {
    setSearch('')
  }

  const handleFiltersToggle = () => {
    filters.toggle()
  }

  const handleCategorySelect = (value: string) => {
    const category = value === GROUP_FILTER_ALL ? 'all' : (value as CourseCategoryKey)
    setSelectedCategory(category)
    setSelectedCourseId(null)
    setSelectedGroupId(null)
  }

  const handleCourseSelect = (value: string) => {
    const courseId = value === GROUP_FILTER_ALL ? null : Number(value)
    setSelectedCourseId(courseId)
    if (courseId === null) {
      setSelectedGroupId(null)
      return
    }
    const selectedGroup = groups.find((group) => group.id === selectedGroupId)
    if (selectedGroup && selectedGroup.courseId !== courseId) setSelectedGroupId(null)
  }

  const handleGroupSelect = (value: string) => {
    const groupId = value === GROUP_FILTER_ALL ? null : Number(value)
    setSelectedGroupId(groupId)
    if (groupId === null) return
    const group = groups.find((candidate) => candidate.id === groupId)
    if (group) setSelectedCourseId(group.courseId)
  }

  const handleRetry = () => {
    if (studentsQuery.isError && !studentsQuery.isFetching) void studentsQuery.refetch()
    if (coursesQuery.isError && !coursesQuery.isFetching) void coursesQuery.refetch()
  }

  const groups = combineCourseGroups(coursesQuery.data)
  const allCourses = coursesQuery.data ?? []
  const courses =
    selectedCategory === 'all'
      ? allCourses
      : allCourses.filter((course) => course.category === selectedCategory)
  const selectedCourse = courses.find((course) => course.id === selectedCourseId) ?? null
  const groupsForCourse =
    selectedCourseId === null ? [] : groups.filter((group) => group.courseId === selectedCourseId)
  const groupsForSelect =
    selectedCourseId === null
      ? groups.filter((group) => courses.some((course) => course.id === group.courseId))
      : groupsForCourse
  const categoryCourseNames = courses.map((course) => course.name)
  const categoryGroupIds = groups
    .filter((group) => courses.some((course) => course.id === group.courseId))
    .map((group) => group.id)

  const normalizedSearch = search.trim().toLocaleLowerCase(UKRAINIAN_LOCALE)
  const allStudents = studentsQuery.data ?? []
  const filteredStudents = allStudents
    .filter((student) => {
      if (
        normalizedSearch &&
        !student.name.toLocaleLowerCase(UKRAINIAN_LOCALE).includes(normalizedSearch)
      ) {
        return false
      }
      if (selectedGroupId !== null) return student.group_ids.includes(selectedGroupId)
      if (selectedCourseId !== null) {
        const courseGroupIds = groupsForCourse.map((group) => group.id)
        const hasCourseGroup = student.group_ids.some((groupId) => courseGroupIds.includes(groupId))
        const hasCourseName = selectedCourse
          ? student.course_names.includes(selectedCourse.name)
          : false
        return hasCourseGroup || hasCourseName
      }
      if (selectedCategory === 'all') return true

      const hasCategoryGroup = student.group_ids.some((groupId) =>
        categoryGroupIds.includes(groupId),
      )
      const hasCategoryName = student.course_names.some((name) =>
        categoryCourseNames.includes(name),
      )
      return hasCategoryGroup || hasCategoryName
    })
    .toSorted((first, second) => first.name.localeCompare(second.name, UKRAINIAN_LOCALE))

  const students = filteredStudents.map(
    (student) =>
      ({
        id: student.id,
        name: student.name,
        avatar: student.avatar,
        avatarRing: student.avatar_ring,
        courseNames: getStudentCourseNames(student.course_names, student.group_ids, groups),
      }) satisfies StudentRowData,
  )
  const error = studentsQuery.error ?? coursesQuery.error ?? null

  const selectedCategoryOption = selectedCategory === GROUP_FILTER_ALL ? null : selectedCategory
  const selectedGroup = groupsForSelect.find((group) => group.id === selectedGroupId) ?? null

  return {
    state: {
      search,
      isFiltersOpen: filters.isOpen,
      selectedCategory,
      selectedCategoryOption,
      selectedCourseId,
      selectedCourse,
      selectedGroupId,
      selectedGroup,
      categories: [...new Set((coursesQuery.data ?? []).map((course) => course.category))],
      courses,
      groupsForCourse,
      groupsForSelect,
      students,
      allCount: allStudents.length,
      error,
      isPending: studentsQuery.isPending || coursesQuery.isPending,
      isError: studentsQuery.isError || coursesQuery.isError,
      isRetrying: studentsQuery.isFetching || coursesQuery.isFetching,
    },
    queries: { students: studentsQuery, courses: coursesQuery },
    functions: {
      handleSearchChange,
      handleClearSearch,
      handleFiltersToggle,
      handleCategorySelect,
      handleCourseSelect,
      handleGroupSelect,
      handleRetry,
    },
  }
}
