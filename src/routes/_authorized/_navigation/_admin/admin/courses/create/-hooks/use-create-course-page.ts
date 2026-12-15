import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import type { CourseResponse } from '#/api/types'

import { useCreateCourseCoursePost } from '#/api/hooks/useCreateCourseCoursePost'
import { getCoursesCourseGetQueryKey } from '#/api/hooks/useGetCoursesCourseGet'
import { useForm } from '#/hooks/use-form'
import { isValidationError } from '#/routes/-lib/request-error'

import { createCourseFormOptions } from '../-lib/create-course-form-options'

export const useCreateCoursePage = () => {
  const queryClient = useQueryClient()

  const [createdCourse, setCreatedCourse] = useState<CourseResponse | null>(null)

  const createCourseMutation = useCreateCourseCoursePost()

  const form = useForm(createCourseFormOptions)

  const isFormSubmitting = form.isSubmitting

  const handleSubmit = form.handleSubmit(async (value) => {
    if (createCourseMutation.isPending || createdCourse) return
    try {
      const course = await createCourseMutation.mutateAsync({
        body: { name: value.name.trim(), category: value.category },
      })
      setCreatedCourse(course)
      await queryClient
        .invalidateQueries({ queryKey: getCoursesCourseGetQueryKey() })
        .catch(() => undefined)
    } catch {
      return
    }
  })

  const handleCreateAnother = () => {
    if (createCourseMutation.isPending) return
    setCreatedCourse(null)
    createCourseMutation.reset()
    form.reset()
  }

  const isSubmitting = createCourseMutation.isPending || isFormSubmitting

  return {
    state: {
      createdCourse,
      isSubmitting,
      isValidationError: isValidationError(createCourseMutation.error),
    },
    mutations: { createCourse: createCourseMutation },
    functions: {
      handleSubmit,
      handleCreateAnother,
    },
    features: { form },
  }
}
