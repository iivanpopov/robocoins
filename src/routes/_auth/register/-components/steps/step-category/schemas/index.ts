import * as v from 'valibot'

import { CourseCategory } from '#/api/types'

export const StepCategorySchema = v.pipe(v.array(v.enum(CourseCategory)), v.minLength(1))
