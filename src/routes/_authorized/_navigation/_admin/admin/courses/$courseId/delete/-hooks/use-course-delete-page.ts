import { useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useDisclosure } from '#/hooks/use-disclosure'
import { useForm } from '#/hooks/use-form'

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

  const form = useForm({
    initialValues: { confirmation: '' },
    schema: DeleteCourseStateSchema,
    shouldValidateOnChange: true,
  })

  const handleSubmit = form.handleSubmit((values) => {
    if (!courseData.course || isDeletedLocally) return
    if (values.confirmation !== courseData.course.name) {
      form.setError('confirmation', 'mismatch')
      return
    }
    dialog.open()
  })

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
    features: { form },
  }
}
