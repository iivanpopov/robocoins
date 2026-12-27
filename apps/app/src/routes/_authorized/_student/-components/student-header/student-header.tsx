import { useTranslate } from "@kanjou/react"

import type { Avatar as AvatarName } from "#/routes/-constants"
import { UserAvatar } from "#/routes/-components/user-avatar"

import type { GREETING_PAIRS } from "../../-constants"

import styles from "./student-header.module.css"

export interface StudentHeaderProps {
  name: string
  avatar: AvatarName | null
  avatarRing: string | null
  greetingVariant: (typeof GREETING_PAIRS)[number]["greeting"]
  captionVariant: (typeof GREETING_PAIRS)[number]["caption"]
  onOpenProfile: () => void
}

export const StudentHeader = (props: StudentHeaderProps) => {
  const t = useTranslate()

  return (
    <header className={styles.header}>
      <div className={styles.greeting}>
        <h1 className={styles.greetingTitle}>{t(props.greetingVariant, { name: props.name })}</h1>
        <span className={styles.greetingCaption}>{t(props.captionVariant)}</span>
      </div>
      <button
        type="button"
        className={styles.profile}
        onClick={props.onOpenProfile}
        title={t("student.profile.title")}
        aria-label={t("student.profile.title")}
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
