import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import type { CourseCategoryKey, CourseGroupResponse } from '#/api/types'

import { LearningCard } from '#/routes/-components/learning-card'
import { formatGroupSchedule } from '#/routes/-lib/parse-group-schedule'

export interface CourseGroupRowProps {
  group: CourseGroupResponse
  category?: CourseCategoryKey
  className?: string
}

export const CourseGroupRow = ({ className, group, category }: CourseGroupRowProps) => {
  const t = useTranslate()
  const groupLabel = formatGroupSchedule(group.name, t)

  return (
    <LearningCard.Root className={className}>
      <LearningCard.Row
        render={
          <Link
            to="/admin/groups/$groupId"
            params={{ groupId: group.id }}
            aria-label={t('admin.groups.open', { name: groupLabel })}
          />
        }
      >
        {!!category && <LearningCard.Icon category={category} />}
        <LearningCard.Content>
          <LearningCard.Title>{groupLabel}</LearningCard.Title>
        </LearningCard.Content>
        <LearningCard.Indicator kind="navigate" />
      </LearningCard.Row>
    </LearningCard.Root>
  )
}
