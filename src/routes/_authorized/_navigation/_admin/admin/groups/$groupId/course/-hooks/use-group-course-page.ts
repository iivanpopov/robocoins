import { useParams } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { useForm } from '#/hooks/use-form'
import { isNotFoundError } from '#/routes/-lib/request-error'

import { useGroupWithCourse } from '../../-hooks/use-group-with-course'
import { ChangeGroupCourseStateSchema } from '../../../-schemas/schemas'

export const useGroupCoursePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/course/',
  })

  const groupId = params.groupId

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null)
  const syncedGroupIdReference = useRef<number | null>(null)

  const groupData = useGroupWithCourse(groupId)

  const form = useForm({
    initialValues: { courseId: '' },
    schema: ChangeGroupCourseStateSchema,
    shouldValidateOnChange: true,
  })

  useEffect(() => {
    const group = groupData.group
    if (!group) return
    if (syncedGroupIdReference.current === group.id) return
    syncedGroupIdReference.current = group.id
    form.handleChange('courseId', String(group.course_id))
  }, [groupData.group, form.handleChange])

  const handleSubmit = form.handleSubmit((values) => {
    const group = groupData.group
    if (!group || selectedCourseId) return
    if (values.courseId === String(group.course_id)) return
    setSelectedCourseId(values.courseId)
  })

  const handleRetry = () => {
    if (groupData.groupQuery.isError && !groupData.groupQuery.isFetching) {
      void groupData.groupQuery.refetch()
    }
    if (groupData.coursesQuery.isError && !groupData.coursesQuery.isFetching) {
      void groupData.coursesQuery.refetch()
    }
  }

  const courseId = form.values.courseId
  const isUnchanged = !!groupData.group && courseId === String(groupData.group.course_id)
  const isNotFound = isNotFoundError(groupData.groupQuery.error)
  const rawError = groupData.groupQuery.error ?? groupData.coursesQuery.error ?? null
  const error = !isNotFound ? rawError : null

  const selectedCourse =
    groupData.coursesQuery.data?.find((course) => String(course.id) === selectedCourseId) ?? null
  const courses = groupData.coursesQuery.data ?? []
  const courseItems = courses.map((course) => ({
    value: String(course.id),
    label: course.name,
    category: course.category,
  }))

  let selectedCourseFallbackId: number | null = null
  if (selectedCourseId) selectedCourseFallbackId = Number(selectedCourseId)

  return {
    state: {
      groupId,
      group: groupData.group,
      course: groupData.course,
      courses,
      courseItems,
      selectedCourseId,
      selectedCourse,
      selectedCourseFallbackId,
      isUnchanged,
      error,
      isNotFound,
      isPending: groupData.groupQuery.isPending || groupData.coursesQuery.isPending,
      isError: !!error,
      isFetching: groupData.groupQuery.isFetching || groupData.coursesQuery.isFetching,
    },
    queries: { group: groupData.groupQuery, courses: groupData.coursesQuery },
    functions: { handleSubmit, handleRetry },
    features: { form },
  }
}
