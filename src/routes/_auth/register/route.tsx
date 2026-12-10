import { createFileRoute, Outlet } from '@tanstack/react-router'
import * as v from 'valibot'

import { getCoursesCourseGetQueryOptions } from '#/api/hooks/useGetCoursesCourseGet'
import { CourseCategory } from '#/api/types'
import { queryClient } from '#/routes/-lib/query'

import { RegisterProvider } from './-components/register-provider'
import { RegisterStep } from './-constants/enum'
import { registerDraft } from './-lib/register-draft'

const RouteSearchSchema = v.object({
  step: v.optional(v.enum(RegisterStep), RegisterStep.Name),
  category: v.optional(v.enum(CourseCategory)),
  drawer: v.optional(v.literal('group')),
})

const RouteComponent = () => {
  const initialState = Route.useLoaderData()

  return (
    <RegisterProvider initialState={initialState}>
      <Outlet />
    </RegisterProvider>
  )
}

export const Route = createFileRoute('/_auth/register')({
  component: RouteComponent,
  validateSearch: RouteSearchSchema,
  gcTime: 0,
  loader: async () => {
    await queryClient.query(getCoursesCourseGetQueryOptions()).catch(() => undefined)
    return registerDraft.get()
  },
})
