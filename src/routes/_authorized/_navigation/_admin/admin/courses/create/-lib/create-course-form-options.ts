import type * as v from 'valibot'

import { CreateCourseStateSchema } from '../../-schemas/schemas'

export type CreateCourseFormValues = v.InferInput<typeof CreateCourseStateSchema>

export const createCourseFormOptions = {
  initialValues: {
    name: '',
    category: 'embedded',
  } satisfies CreateCourseFormValues,
  schema: CreateCourseStateSchema,
  shouldValidateOnChange: true,
}
