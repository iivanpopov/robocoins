import { useParams } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { useForm } from '#/hooks/use-form'

import { useCourseRecord } from '../../-hooks/use-course-record'
import { RenameCourseStateSchema } from '../../../-schemas'

export const useCourseRenamePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/rename/',
  })

  const courseId = params.courseId

  const [renamedName, setRenamedName] = useState<string | null>(null)
  const syncedCourseIdRef = useRef<number | null>(null)

  const courseData = useCourseRecord(courseId)

  const form = useForm({
    initialValues: { name: courseData.course?.name ?? '' },
    schema: RenameCourseStateSchema,
    shouldValidateOnChange: true,
  })

  const handleSyncName = useEffectEvent((name: string) => {
    form.handleChange('name', name)
  })

  useEffect(() => {
    const course = courseData.course
    if (!course) return
    if (syncedCourseIdRef.current === course.id) return
    syncedCourseIdRef.current = course.id
    handleSyncName(course.name)
  }, [courseData.course])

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
