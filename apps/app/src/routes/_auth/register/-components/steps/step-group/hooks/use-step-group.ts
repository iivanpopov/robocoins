import type { SyntheticEvent } from "react"
import { useState } from "react"

import { useGetCoursesCourseGet } from "#/api/hooks"

import { useRegisterCategoryStep } from "../../../../-hooks/use-register-category-step"
import { filterGroupIdsByCourses } from "../../../../-lib/filter-group-ids"
import { getSelectedCoursesOutsideCategory } from "../../../../-lib/get-selected-courses-outside-category"
import { useRegisterDraft } from "../../../register-provider"

export const useStepGroup = () => {
  const register = useRegisterDraft()
  const navigation = useRegisterCategoryStep()
  const [hasSelectionError, setHasSelectionError] = useState(false)

  const coursesQuery = useGetCoursesCourseGet()

  const course = coursesQuery.data?.find(
    (item) =>
      item.category === navigation.category &&
      !!item.groups?.length &&
      register.state.courseIds?.includes(item.id),
  )
  const group = course?.groups?.find((item) => register.state.groupIds?.includes(item.id))

  const handleRetryCourses = () => {
    void coursesQuery.refetch()
  }

  const handleSelectGroup = (id: number) => {
    if (!coursesQuery.isSuccess || !course?.groups?.some((item) => item.id === id)) return
    setHasSelectionError(false)
    const otherCourses = getSelectedCoursesOutsideCategory(
      coursesQuery.data,
      register.state,
      navigation.category,
    )
    const otherGroupIds = filterGroupIdsByCourses(otherCourses, register.state.groupIds) ?? []
    register.setState({ groupIds: [...otherGroupIds, id] })
  }

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!coursesQuery.isSuccess) return
    if (!group) {
      setHasSelectionError(true)
      return
    }
    navigation.handleNextCategory()
  }

  return {
    state: {
      course,
      selectedGroupId: group?.id,
      hasSelectionError,
    },
    queries: { courses: coursesQuery },
    functions: { handleSelectGroup, handleSubmit, handleRetryCourses },
  }
}
