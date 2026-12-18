import type { QueryClient } from '@tanstack/react-query'

import { getAllStudentsStudentGetQueryKey } from '#/api/hooks/useGetAllStudentsStudentGet'
import { getCoursesCourseGetQueryKey } from '#/api/hooks/useGetCoursesCourseGet'
import { getTeacherGroupsTeacherGroupsGetQueryKey } from '#/api/hooks/useGetTeacherGroupsTeacherGroupsGet'
import { invalidateQueries } from '#/lib/invalidate-queries'

export const invalidateMembershipCaches = (queryClient: QueryClient) => {
  return invalidateQueries(queryClient, [
    getCoursesCourseGetQueryKey(),
    getAllStudentsStudentGetQueryKey(),
    getTeacherGroupsTeacherGroupsGetQueryKey(),
    [{ url: '/group/id/:group_id' }],
    [{ url: '/group/course/:course_id' }],
    [{ url: '/group/name/:name' }],
    [{ url: '/student/:student_id' }],
    [{ url: '/teacher/course/:course_id/groups' }],
    [{ url: '/course/category/:category' }],
  ])
}
