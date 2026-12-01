import { useSelector } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'

import { useCreateCourseCoursePost } from '#/api/hooks/useCreateCourseCoursePost'
import { getCoursesCourseGetQueryKey } from '#/api/hooks/useGetCoursesCourseGet'
import type { CourseResponse } from '#/api/types'
import { useAppForm } from '#/lib/form'

import { createCourseFormOptions } from '../-lib'
import type { CourseErrorKey } from '../../-types'
import { getCourseErrorKey } from '../../-utils'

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

  const form = useAppForm({
    ...createCourseFormOptions,
    listeners: { onChange: () => createCourseMutation.reset() },
    onSubmit: (submission) => {
      if (createCourseMutation.isPending || createdCourse) return
      const value = submission.value
      createCourseMutation.mutate({ body: { name: value.name.trim(), category: value.category } })
    },
  })

  const isFormSubmitting = useSelector(form.store, (formState) => formState.isSubmitting)

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (createCourseMutation.isPending || createdCourse) return
    void form.handleSubmit()
  }

  const handleCreateAnother = () => {
    if (createCourseMutation.isPending) return
    setCreatedCourse(null)
    createCourseMutation.reset()
    form.reset()
  }

  let errorKey: CourseErrorKey | null = null
  if (createCourseMutation.isError) {
    if (createCourseMutation.error.status === 422) {
      errorKey = 'admin.courses.create.error.validation'
    } else {
      errorKey = getCourseErrorKey(createCourseMutation.error, 'admin.courses.create.error')
    }
  }

  const isSubmitting = createCourseMutation.isPending || isFormSubmitting

  return {
    state: {
      createdCourse,
      errorKey,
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
