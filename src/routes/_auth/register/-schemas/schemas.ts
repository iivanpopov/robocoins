import * as v from 'valibot'

import { CourseCategory } from '#/api/types'
import { AVATARS } from '#/routes/-constants/constants'

export const RegisterNameSchema = v.object({
  first: v.pipe(v.string(), v.trim(), v.minLength(1)),
  last: v.pipe(v.string(), v.trim(), v.minLength(1)),
})

const RegisterDraftNameSchema = v.object({
  first: v.pipe(v.string(), v.trim()),
  last: v.pipe(v.string(), v.trim()),
})

export const RegisterDraftSchema = v.object({
  version: v.optional(v.literal(4), 4),
  name: v.optional(RegisterDraftNameSchema),
  avatar: v.optional(v.picklist(AVATARS)),
  categories: v.optional(v.array(v.enum(CourseCategory))),
  courseIds: v.optional(v.array(v.pipe(v.number(), v.integer(), v.minValue(1)))),
  groupIds: v.optional(v.array(v.pipe(v.number(), v.integer(), v.minValue(1)))),
})
export type RegisterDraft = v.InferOutput<typeof RegisterDraftSchema>
