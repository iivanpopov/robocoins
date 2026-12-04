import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { useCreateCourseCoursePost } from '#/api/hooks/useCreateCourseCoursePost'
import { getCoursesCourseGetQueryKey } from '#/api/hooks/useGetCoursesCourseGet'
import type { CourseResponse } from '#/api/types'
import { useForm } from '#/hooks'

import { createCourseFormOptions } from '../-lib'
import type { CourseError } from '../../-lib'
import { getCourseError } from '../../-lib'

export const useCreateCoursePage = () => {
  const queryClient = useQueryClient()

  const [createdCourse, setCreatedCourse] = useState<CourseResponse | null>(null)

  const createCourseMutation = useCreateCourseCoursePost({
    mutation: {
      onSuccess: async (course) => {
        setCreatedCourse(course)
        await queryClient
          .invalidateQueries({ queryKey: getCoursesCourseGetQueryKey() })
          .catch(() => undefined)
      },
    },
  })

  const form = useForm(createCourseFormOptions)

  const isFormSubmitting = form.isSubmitting

  const handleSubmit = form.handleSubmit((value) => {
    if (createCourseMutation.isPending || createdCourse) return
    createCourseMutation.mutate({ body: { name: value.name.trim(), category: value.category } })
  })

  const handleCreateAnother = () => {
    if (createCourseMutation.isPending) return
    setCreatedCourse(null)
    createCourseMutation.reset()
    form.reset()
  }

  let errorMessage: CourseError | null = null
  if (createCourseMutation.isError) {
    if (createCourseMutation.error.status === 422) {
      errorMessage = 'admin.courses.create.error.validation'
    } else {
      errorMessage = getCourseError(createCourseMutation.error, 'admin.courses.create.error')
    }
  }

  const isSubmitting = createCourseMutation.isPending || isFormSubmitting

  return {
    state: {
      createdCourse,
      errorMessage,
      isSubmitting,
    },
    mutations: { createCourse: createCourseMutation },
    functions: {
      handleSubmit,
      handleCreateAnother,
    },
    features: { form },
  }
}
