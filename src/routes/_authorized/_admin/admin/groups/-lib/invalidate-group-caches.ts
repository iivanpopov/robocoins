import type { QueryClient } from "@tanstack/react-query"

import { getCoursesCourseGetQueryKey } from "#/api/hooks/useGetCoursesCourseGet"
import { getTeacherGroupsTeacherGroupsGetQueryKey } from "#/api/hooks/useGetTeacherGroupsTeacherGroupsGet"
import { getUsersUsersGetQueryKey } from "#/api/hooks/useGetUsersUsersGet"
import { invalidateQueries } from "#/lib/invalidate-queries"

export const invalidateGroupCaches = (queryClient: QueryClient) => {
  return invalidateQueries(queryClient, [
    getCoursesCourseGetQueryKey(),
    getUsersUsersGetQueryKey(),
    getTeacherGroupsTeacherGroupsGetQueryKey(),
    [{ url: "/group/course/:course_id" }],
    [{ url: "/group/id/:group_id" }],
    [{ url: "/course/category/:category" }],
    [{ url: "/teacher/:teacher_id" }],
    [{ url: "/teacher/course/:course_id/groups" }],
  ])
}
