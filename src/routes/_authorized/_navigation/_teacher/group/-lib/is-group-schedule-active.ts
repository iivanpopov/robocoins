import type { parseGroupSchedule } from '#/routes/-lib/parse-group-schedule'

import { getGroupLessonWindow } from './get-group-lesson-window'

export const isGroupScheduleActive = (
  schedule: ReturnType<typeof parseGroupSchedule>,
  now: Date | null,
) => {
  return !!getGroupLessonWindow(schedule, now)
}
