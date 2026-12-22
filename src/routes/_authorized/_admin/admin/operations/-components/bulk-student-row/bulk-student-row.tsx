import { useTranslate } from "@kanjou/react"

import { Checkbox } from "#/components/ui"
import { UserCard } from "#/routes/-components/user-card"

export interface BulkStudentRowData {
  id: number
  name: string
  balance: number
}

export interface BulkStudentRowProps {
  student: BulkStudentRowData
  isSelected: boolean
  isDisabled: boolean
  onToggle: (studentId: number, selected: boolean) => void
}

export const BulkStudentRow = ({
  student,
  isSelected,
  isDisabled,
  onToggle,
}: BulkStudentRowProps) => {
  const t = useTranslate()

  const checkboxId = `operations-student-${student.id}`

  return (
    <UserCard.Root isSelected={isSelected}>
      <Checkbox
        id={checkboxId}
        size="lg"
        checked={isSelected}
        disabled={isDisabled}
        onCheckedChange={(checked) => onToggle(student.id, checked)}
      />
      <UserCard.Avatar name={student.name} />
      <UserCard.Content render={<label htmlFor={checkboxId} />}>
        <UserCard.Name>{student.name}</UserCard.Name>
        <UserCard.Description>
          {`${t("coins.amount", { count: student.balance })} ${t("coins.unit", { count: student.balance })}`}
        </UserCard.Description>
      </UserCard.Content>
    </UserCard.Root>
  )
}
