import * as v from 'valibot'

import { CourseCategory } from '#/api/types'

import { CATEGORY_NAME_MAX_LENGTH, COURSE_NAME_MAX_LENGTH } from '../-constants/constants'

export const CourseIdParamsSchema = v.object({
  courseId: v.pipe(
    v.string(),
    v.regex(/^\d+$/),
    v.transform(Number),
    v.safeInteger(),
    v.minValue(1),
  ),
})

export const CourseNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(COURSE_NAME_MAX_LENGTH),
)

export const CategoryKeyParamsSchema = v.object({
  category: v.enum(CourseCategory),
})

export const CategoryNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(CATEGORY_NAME_MAX_LENGTH),
)

export const CreateCourseStateSchema = v.object({
  name: CourseNameSchema,
  category: v.enum(CourseCategory),
})

export const RenameCourseStateSchema = v.object({
  name: CourseNameSchema,
})

export const ChangeCourseCategoryStateSchema = v.object({
  category: v.enum(CourseCategory),
})

export const DeleteCourseStateSchema = v.object({
  confirmation: v.pipe(v.string(), v.trim(), v.minLength(1)),
})

export const CreateCategoryStateSchema = v.object({
  name: CategoryNameSchema,
})

export const RenameCategoryStateSchema = v.object({
  name: CategoryNameSchema,
})
