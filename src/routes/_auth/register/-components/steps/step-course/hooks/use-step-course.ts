import { useNavigate, useSearch } from '@tanstack/react-router'
import { useState } from 'react'

import { useGetCoursesCourseGet } from '#/api/hooks'
import type { CourseCategoryKey } from '#/api/types'

import { RegisterStep } from '../../../../-constants/enum'
import { useRegisterCategoryStep } from '../../../../-hooks/use-register-category-step'
import { filterGroupIdsByCourses } from '../../../../-lib/filter-group-ids'
import { getSelectedCoursesOutsideCategory } from '../../../../-lib/get-selected-courses-outside-category'
import { useRegisterDraft } from '../../../register-provider'

export const useStepCourse = () => {
  const navigate = useNavigate({ from: '/register' })
  const search = useSearch({ from: '/_auth/register' })

  const register = useRegisterDraft()
  const navigation = useRegisterCategoryStep()
  const [errorCategory, setErrorCategory] = useState<CourseCategoryKey | undefined | null>(null)

  const coursesQuery = useGetCoursesCourseGet()

  const courses =
    coursesQuery.data?.filter(
      (course) => course.category === navigation.category && !!course.groups?.length,
    ) ?? []
  const selectedCourse = courses.find((course) => register.state.courseIds?.includes(course.id))
  const selectedGroup = selectedCourse?.groups?.find((group) =>
    register.state.groupIds?.includes(group.id),
  )

  const handleRetryCourses = () => {
    void coursesQuery.refetch()
  }

  const handleNext = () => {
    if (!coursesQuery.isSuccess) return
    if (!selectedCourse) {
      setErrorCategory(navigation.category)
      return
    }
    if (!selectedGroup) {
      void navigate({
        search: { step: RegisterStep.Course, category: navigation.category, drawer: 'group' },
        resetScroll: false,
      })
      return
    }
    navigation.handleNextCategory()
  }

  const handleSelectCourse = async (id: number) => {
    if (!coursesQuery.isSuccess) return
    const course = courses.find((item) => item.id === id)
    if (!course) return

    setErrorCategory(null)
    const otherCourses = getSelectedCoursesOutsideCategory(
      coursesQuery.data,
      register.state,
      navigation.category,
    )
    const selectedCourses = [...otherCourses, course]

    await register.setState({
      courseIds: selectedCourses.map((course) => course.id),
      groupIds: filterGroupIdsByCourses(selectedCourses, register.state.groupIds),
    })
    await navigate({
      search: { step: RegisterStep.Course, category: navigation.category, drawer: 'group' },
      resetScroll: false,
    })
  }

  const handleDrawerOpenChange = (isOpen: boolean) => {
    if (isOpen) return
    void navigate({
      search: { step: RegisterStep.Course, category: navigation.category },
      replace: true,
      resetScroll: false,
    })
  }

  return {
    state: {
      courses,
      selectedCourseId: selectedCourse?.id,
      selectedGroup,
      hasSelectionError: errorCategory === navigation.category && !selectedCourse,
      isDrawerOpen: search.drawer === 'group',
      category: navigation.category,
      index: navigation.index,
      total: navigation.total,
      previousSearch: navigation.previousSearch,
    },
    queries: { courses: coursesQuery },
    functions: { handleSelectCourse, handleDrawerOpenChange, handleNext, handleRetryCourses },
  }
}
