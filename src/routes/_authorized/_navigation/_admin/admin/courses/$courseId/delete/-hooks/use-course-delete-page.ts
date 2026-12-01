import { useParams } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'
import * as v from 'valibot'

import { useField } from '#/hooks/use-field'

import { useCourseRecord } from '../../-hooks/use-course-record'
import { DeleteCourseStateSchema } from '../../../-schemas'
import type { CourseErrorKey } from '../../../-types'
import { getCourseErrorKey } from '../../../-utils'

export const useCourseDeletePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/delete/',
  })

  const courseId = params.courseId

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeletedLocally, setIsDeletedLocally] = useState(false)

  const courseData = useCourseRecord(courseId)

  const confirmationField = useField('', {
    schema: v.pipe(
      v.string('invalid'),
      v.trim(),
      v.check((value) => v.is(DeleteCourseStateSchema.entries.confirmation, value), 'invalid'),
      v.check(() => !!courseData.course, 'unavailable'),
      v.check((value) => value === courseData.course?.name, 'mismatch'),
    ),
    onSubmit: (value) => {
      if (!courseData.course || isDeletedLocally) return
      if (value.trim() !== courseData.course.name) return
      setIsDialogOpen(true)
    },
  })

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!courseData.course || isDeletedLocally) return
    void confirmationField.handleSubmit()
  }

  const handleDialogOpenChange = (isOpen: boolean) => {
    setIsDialogOpen(isOpen)
  }

  const handleConfirmDelete = () => {
    if (isDeletedLocally) return
    setIsDialogOpen(false)
    setIsDeletedLocally(true)
  }

  const handleRetry = () => {
    if (courseData.coursesQuery.isFetching) return
    void courseData.coursesQuery.refetch()
  }

  let errorKey: CourseErrorKey | null = null
  if (courseData.coursesQuery.isError) {
    errorKey = getCourseErrorKey(courseData.coursesQuery.error, 'courses.error.load')
  }

  const isPending = courseData.coursesQuery.isPending
  const isError = courseData.coursesQuery.isError
  const isFetching = courseData.coursesQuery.isFetching
  const isNotFound = courseData.coursesQuery.isSuccess && !courseData.course

  return {
    state: {
      courseId,
      course: courseData.course,
      isDialogOpen,
      isDeletedLocally,
      errorKey,
      isPending,
      isError,
      isFetching,
      isNotFound,
    },
    queries: { courses: courseData.coursesQuery },
    functions: {
      handleSubmit,
      handleDialogOpenChange,
      handleConfirmDelete,
      handleRetry,
    },
    features: { confirmationField },
  }
}
