import { Checkbox } from '#/components/ui'
import { UserCard } from '#/routes/-components/user-card'

import type { MembershipStudentCandidate } from '../../../../../-lib/membership'

export interface MembershipStudentOptionProps {
  id: string
  student: MembershipStudentCandidate
  isChecked: boolean
  isDisabled?: boolean
  meta?: string
  onCheckedChange: (studentId: number, checked: boolean) => void
}

export const MembershipStudentOption = (props: MembershipStudentOptionProps) => {
  const handleCheckedChange = (value: boolean | 'indeterminate') => {
    props.onCheckedChange(props.student.id, value === true)
  }

  return (
    <UserCard.Root isSelected={props.isChecked}>
      <Checkbox
        id={props.id}
        size="lg"
        checked={props.isChecked}
        disabled={props.isDisabled}
        onCheckedChange={handleCheckedChange}
      />
      <UserCard.Avatar
        name={props.student.name}
        avatar={props.student.avatar}
        avatarRing={props.student.avatarRing}
      />
      <UserCard.Content render={<label htmlFor={props.id} />}>
        <UserCard.Name>{props.student.name}</UserCard.Name>
        {!!props.meta && <UserCard.Description>{props.meta}</UserCard.Description>}
      </UserCard.Content>
    </UserCard.Root>
  )
}
