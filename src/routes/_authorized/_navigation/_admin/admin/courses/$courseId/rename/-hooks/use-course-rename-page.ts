import { useParams } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { useForm } from '#/hooks/use-form'

import { useCourseRecord } from '../../-hooks/use-course-record'
import { RenameCourseStateSchema } from '../../../-schemas/schemas'

export const useCourseRenamePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/rename/',
  })

  const courseId = params.courseId

  const [renamedName, setRenamedName] = useState<string | null>(null)
  const syncedCourseIdReference = useRef<number | null>(null)

  const courseData = useCourseRecord(courseId)

  const form = useForm({
    initialValues: { name: courseData.course?.name ?? '' },
    schema: RenameCourseStateSchema,
    shouldValidateOnChange: true,
  })

  useEffect(() => {
    const course = courseData.course
    if (!course) return
    if (syncedCourseIdReference.current === course.id) return
    syncedCourseIdReference.current = course.id
    form.handleChange('name', course.name)
  }, [courseData.course, form.handleChange])

  const handleSubmit = form.handleSubmit((values) => {
    if (!courseData.course || renamedName) return
    setRenamedName(values.name.trim())
  })

  const handleRetry = () => {
    if (courseData.coursesQuery.isFetching) return
    void courseData.coursesQuery.refetch()
  }

  const isUnchanged = !!courseData.course && form.values.name.trim() === courseData.course.name

  const isPending = courseData.coursesQuery.isPending
  const isError = courseData.coursesQuery.isError
  const isFetching = courseData.coursesQuery.isFetching
  const isNotFound = courseData.coursesQuery.isSuccess && !courseData.course

  return {
    state: {
      courseId,
      course: courseData.course,
      renamedName,
      isUnchanged,
      isPending,
      isError,
      isFetching,
      isNotFound,
    },
    queries: { courses: courseData.coursesQuery },
    functions: {
      handleSubmit,
      handleRetry,
    },
    features: { form },
  }
}
