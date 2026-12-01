import { formOptions } from '@tanstack/react-form'
import type * as v from 'valibot'

import { CreateCourseStateSchema } from '../../-schemas'

const defaultValues: v.InferInput<typeof CreateCourseStateSchema> = {
  name: '',
  category: 'embedded',
}

export const createCourseFormOptions = formOptions({
  defaultValues,
  validators: { onChange: CreateCourseStateSchema },
})
