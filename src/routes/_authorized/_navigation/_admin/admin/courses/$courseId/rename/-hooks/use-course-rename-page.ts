import { useParams } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { useField } from '#/hooks/use-field'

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

  const nameField = useField(courseData.course?.name ?? '', {
    schema: RenameCourseStateSchema.entries.name,
    onSubmit: (value) => {
      if (!courseData.course || renamedName) return
      setRenamedName(value.trim())
    },
  })

  useEffect(() => {
    const course = courseData.course
    if (!course) return
    if (syncedCourseIdReference.current === course.id) return
    syncedCourseIdReference.current = course.id
    nameField.setValue(course.name)
  }, [courseData.course, nameField])

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!courseData.course || renamedName) return
    void nameField.handleSubmit()
  }

  const handleRetry = () => {
    if (courseData.coursesQuery.isFetching) return
    void courseData.coursesQuery.refetch()
  }

  const isUnchanged = !!courseData.course && nameField.value.trim() === courseData.course.name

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
    features: { nameField },
  }
}
