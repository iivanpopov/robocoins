import { useParams } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import type { CourseCategoryKey } from '#/api/types'
import { useForm } from '#/hooks/use-form'

import { useCourseRecord } from '../../-hooks/use-course-record'
import { ChangeCourseCategoryStateSchema } from '../../../-schemas/schemas'

export const useCourseCategoryPage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/$courseId/category/',
  })

  const courseId = params.courseId

  const [selectedCategory, setSelectedCategory] = useState<CourseCategoryKey | null>(null)
  const syncedCategoryReference = useRef<CourseCategoryKey | null>(null)

  const courseData = useCourseRecord(courseId)

  const form = useForm<{ category: CourseCategoryKey }>({
    initialValues: { category: courseData.course?.category ?? 'embedded' },
    schema: ChangeCourseCategoryStateSchema,
    shouldValidateOnChange: true,
  })

  useEffect(() => {
    const course = courseData.course
    if (!course) return
    if (syncedCategoryReference.current === course.category) return
    syncedCategoryReference.current = course.category
    form.handleChange('category', course.category)
  }, [courseData.course, form.handleChange])

  const handleSubmit = form.handleSubmit((values) => {
    if (!courseData.course || selectedCategory) return
    if (values.category === courseData.course.category) return
    setSelectedCategory(values.category)
  })

  const handleRetry = () => {
    if (courseData.coursesQuery.isFetching) return
    void courseData.coursesQuery.refetch()
  }

  const isUnchanged = !!courseData.course && form.values.category === courseData.course.category

  const isPending = courseData.coursesQuery.isPending
  const isError = courseData.coursesQuery.isError
  const isFetching = courseData.coursesQuery.isFetching
  const isNotFound = courseData.coursesQuery.isSuccess && !courseData.course

  return {
    state: {
      courseId,
      course: courseData.course,
      selectedCategory,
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
