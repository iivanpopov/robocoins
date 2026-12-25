import type { CourseResponse } from "#/api/types"
import type { CourseCategoryFilter } from "#/routes/-constants"
import { ALL_COURSE_CATEGORIES } from "#/routes/-constants"

export interface CourseFilter {
  query: string
  category: CourseCategoryFilter
}

export const filterCourses = (courses: CourseResponse[], filter: CourseFilter) => {
  const query = filter.query.trim().toLocaleLowerCase("uk")

  return courses
    .filter((course) => {
      if (filter.category !== ALL_COURSE_CATEGORIES && course.category !== filter.category) {
        return false
      }

      if (!query) return true

      if (course.name.toLocaleLowerCase("uk").includes(query)) return true

      return (course.groups ?? []).some((group) =>
        group.name.toLocaleLowerCase("uk").includes(query),
      )
    })
    .toSorted((first, second) => first.name.localeCompare(second.name, "uk"))
}
