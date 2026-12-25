import type { CourseResponse } from "#/api/types"

export const filterGroupIdsByCourses = (
  courses: CourseResponse[],
  groupIds: number[] | undefined,
) =>
  groupIds?.filter((groupId) =>
    courses.some((course) => course.groups?.some((group) => group.id === groupId)),
  )
