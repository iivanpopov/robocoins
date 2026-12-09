import { useParams } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'
import * as v from 'valibot'

import { useDisclosure } from '#/hooks/use-disclosure'
import { useField } from '#/hooks/use-field'

import { useCourseRecord } from '../../-hooks/use-course-record'
import { DeleteCourseStateSchema } from '../../../-schemas/schemas'

export const useCourseDeletePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/delete/',
  })

  const courseId = params.courseId

  const dialog = useDisclosure()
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
      dialog.open()
    },
  })

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!courseData.course || isDeletedLocally) return
    void confirmationField.handleSubmit()
  }

  const handleDialogOpenChange = (isOpen: boolean) => {
    dialog.toggle(isOpen)
  }

  const handleConfirmDelete = () => {
    if (isDeletedLocally) return
    dialog.close()
    setIsDeletedLocally(true)
  }

  const handleRetry = () => {
    if (courseData.coursesQuery.isFetching) return
    void courseData.coursesQuery.refetch()
  }

  const isPending = courseData.coursesQuery.isPending
  const isError = courseData.coursesQuery.isError
  const isFetching = courseData.coursesQuery.isFetching
  const isNotFound = courseData.coursesQuery.isSuccess && !courseData.course

  return {
    state: {
      courseId,
      course: courseData.course,
      isDialogOpen: dialog.isOpen,
      isDeletedLocally,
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
