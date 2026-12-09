import * as v from 'valibot'

export const DeleteGroupConfirmationSchema = v.object({
  confirmation: v.pipe(v.string(), v.trim(), v.minLength(1)),
})
