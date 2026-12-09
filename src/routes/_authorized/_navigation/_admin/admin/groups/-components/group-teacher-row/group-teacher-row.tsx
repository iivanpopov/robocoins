import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { UserCard } from '#/routes/-components/user-card'

export interface GroupTeacherRowProps {
  userId: number
  name: string | null
  className?: string
}

export const GroupTeacherRow = ({ name, userId, className }: GroupTeacherRowProps) => {
  const t = useTranslate()

  const content = (
    <>
      <UserCard.Avatar name={name ?? String(userId)} />
      <UserCard.Content>
        {!!name && <UserCard.Name>{name}</UserCard.Name>}
        {!name && (
          <UserCard.Name>{t('admin.groups.teacher-unknown', { id: userId })}</UserCard.Name>
        )}
        <UserCard.Description>{t('role.teacher')}</UserCard.Description>
      </UserCard.Content>
    </>
  )

  if (!name) {
    return (
      <UserCard.Root className={className} render={<article />}>
        {content}
      </UserCard.Root>
    )
  }

  return (
    <UserCard.Root
      className={className}
      render={
        <Link
          to="/admin/people/teachers/$userId"
          params={{ userId: userId }}
          aria-label={t('profile.open-label', { name: name })}
        />
      }
    >
      {content}
      <UserCard.Indicator />
    </UserCard.Root>
  )
}
