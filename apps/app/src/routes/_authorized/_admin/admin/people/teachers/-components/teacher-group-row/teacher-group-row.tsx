import { useTranslate } from "@kanjou/react"

import UsersThreeBoldIcon from "~icons/solar/users-group-rounded-bold"

import type { TeacherGroupProfile } from "#/api/types"
import { LearningCard } from "#/routes/-components/learning-card"
import { formatGroupSchedule } from "#/routes/-lib/parse-group-schedule"

export interface TeacherGroupRowProps {
  group: TeacherGroupProfile
  className?: string
}

export const TeacherGroupRow = ({ className, group }: TeacherGroupRowProps) => {
  const t = useTranslate()
  const schedule = formatGroupSchedule(group.name, t)

  return (
    <LearningCard.Root className={className} render={<article />}>
      <LearningCard.Row>
        <LearningCard.Icon>
          <UsersThreeBoldIcon />
        </LearningCard.Icon>
        <LearningCard.Content>
          <LearningCard.Title>{schedule}</LearningCard.Title>
          <LearningCard.Description>{group.course_name}</LearningCard.Description>
        </LearningCard.Content>
      </LearningCard.Row>
    </LearningCard.Root>
  )
}
