import type { TeacherGroupProfile } from '#/api/types'
import { LearningCard } from '#/routes/-components'

export interface TeacherGroupRowProps {
  group: TeacherGroupProfile
  className?: string
}

export const TeacherGroupRow = ({ className, group }: TeacherGroupRowProps) => {
  return (
    <LearningCard.Root className={className} render={<article />}>
      <LearningCard.Row>
        <LearningCard.Icon>
          <span className="i-ph:users-three-bold" />
        </LearningCard.Icon>
        <LearningCard.Content>
          <LearningCard.Title>{group.name}</LearningCard.Title>
          <LearningCard.Description>{group.course_name}</LearningCard.Description>
        </LearningCard.Content>
      </LearningCard.Row>
    </LearningCard.Root>
  )
}
