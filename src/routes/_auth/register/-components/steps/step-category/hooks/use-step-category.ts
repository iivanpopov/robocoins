import { useNavigate } from '@tanstack/react-router'
import { useState, type SyntheticEvent } from 'react'
import * as v from 'valibot'

import { useGetCoursesCourseGet } from '#/api/hooks'
import type { CourseCategoryKey } from '#/api/types'

import { RegisterStep } from '../../../../-constants/enum'
import { filterGroupIdsByCourses } from '../../../../-lib/filter-group-ids'
import { useRegisterDraft } from '../../../register-provider'
import { StepCategorySchema } from '../schemas/schemas'

export const useStepCategory = () => {
  const navigate = useNavigate({ from: '/register' })

  const register = useRegisterDraft()
  const [hasSelectionError, setHasSelectionError] = useState(false)

  const coursesQuery = useGetCoursesCourseGet()

  const availableCourses = coursesQuery.data?.filter((course) => !!course.groups?.length) ?? []
  const categories = [...new Set(availableCourses.map((course) => course.category))].map(
    (category) => ({
      category,
      courses: availableCourses
        .filter((course) => course.category === category)
        .slice(0, 5)
        .map((course) => course.name)
        .join(', '),
    }),
  )
  const savedCategories = register.state.categories ?? []
  const selectedCategories = savedCategories.filter((category) =>
    categories.some((item) => item.category === category),
  )

  const handleRetryCourses = () => {
    void coursesQuery.refetch()
  }

  const saveCategories = (nextCategories: CourseCategoryKey[]) => {
    const courses = availableCourses.filter((course) => nextCategories.includes(course.category))
    const courseIds = nextCategories.flatMap((category) => {
      const course = courses.find(
        (item) => item.category === category && register.state.courseIds?.includes(item.id),
      )
      if (!course) return []
      return [course.id]
    })
    return register.setState({
      categories: nextCategories,
      courseIds,
      groupIds: filterGroupIdsByCourses(
        courses.filter((course) => courseIds.includes(course.id)),
        register.state.groupIds,
      ),
    })
  }

  const handleToggleCategory = (category: CourseCategoryKey) => {
    if (!coursesQuery.isSuccess) return
    setHasSelectionError(false)
    let nextCategories = [...selectedCategories, category]
    if (selectedCategories.includes(category)) {
      nextCategories = selectedCategories.filter((value) => value !== category)
    }
    void saveCategories(nextCategories)
  }

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!coursesQuery.isSuccess) return
    if (!v.safeParse(StepCategorySchema, selectedCategories).success) {
      setHasSelectionError(true)
      return
    }
    if (selectedCategories.length !== savedCategories.length) {
      await saveCategories(selectedCategories)
    }
    await navigate({
      search: { step: RegisterStep.Course, category: selectedCategories[0] },
      viewTransition: { types: ['slide-forward'] },
    })
  }

  return {
    state: { categories, selectedCategories, hasSelectionError },
    queries: { courses: coursesQuery },
    functions: { handleToggleCategory, handleSubmit, handleRetryCourses },
  }
}
