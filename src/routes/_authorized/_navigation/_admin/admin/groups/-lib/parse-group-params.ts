import { notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { GroupIdParamsSchema } from '../-schemas/schemas'

export const parseGroupIdParams = (params: { groupId: string }) => {
  const result = v.safeParse(GroupIdParamsSchema, params)
  if (!result.success) throw notFound()
  return result.output
}
