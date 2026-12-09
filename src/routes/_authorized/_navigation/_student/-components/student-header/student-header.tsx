import { useTranslate } from '@kanjou/react'

import { UserAvatar } from '#/routes/-components/user-avatar'
import type { Avatar as AvatarName } from '#/routes/-constants/constants'

import styles from './student-header.module.css'

export interface StudentHeaderProps {
  name: string
  avatar: AvatarName | null
  avatarRing: string | null
  greetingVariant: string
  captionVariant: string
  onOpenProfile: () => void
}

export const StudentHeader = (props: StudentHeaderProps) => {
  const t = useTranslate()

  return (
    <header className={styles.header}>
      <div className={styles.greeting}>
        <span className={styles.greetingTitle}>{t.unsafe(props.greetingVariant)}</span>
        <span className={styles.greetingCaption}>{t.unsafe(props.captionVariant)}</span>
      </div>
      <button
        type="button"
        className={styles.profile}
        onClick={props.onOpenProfile}
        title={t('student.profile.title')}
        aria-label={t('student.profile.title')}
      >
        <UserAvatar
          name={props.name}
          avatar={props.avatar}
          avatarRing={props.avatarRing}
          size="lg"
          className={styles.avatar}
        />
      </button>
    </header>
  )
}
