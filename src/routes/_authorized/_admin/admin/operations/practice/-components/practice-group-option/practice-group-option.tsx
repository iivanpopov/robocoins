import { useTranslate } from '@kanjou/react'

import { LearningCard } from '#/routes/-components/learning-card'
import { formatGroupSchedule } from '#/routes/-lib/parse-group-schedule'

export interface PracticeGroupOptionData {
  id: number
  name: string
  courseName: string
  studentsCount: number
}

export interface PracticeGroupOptionProps {
  group: PracticeGroupOptionData
  isSelected: boolean
  isDisabled: boolean
  onSelect: (groupId: number) => void
}

export const PracticeGroupOption = ({
  isSelected,
  isDisabled,
  onSelect,
  group,
}: PracticeGroupOptionProps) => {
  const t = useTranslate()

  return (
    <LearningCard.Root>
      <LearningCard.Row
        render={
          <button
            type="button"
            aria-pressed={isSelected}
            disabled={isDisabled}
            onClick={() => onSelect(group.id)}
          />
        }
      >
        <LearningCard.Content>
          <LearningCard.Title>{group.courseName}</LearningCard.Title>
          <LearningCard.Description>{formatGroupSchedule(group.name, t)}</LearningCard.Description>
        </LearningCard.Content>
        <LearningCard.Meta>
          <span>{t('group.students-count', { count: group.studentsCount })}</span>
          <LearningCard.Indicator kind="select" />
        </LearningCard.Meta>
      </LearningCard.Row>
    </LearningCard.Root>
  )
}
