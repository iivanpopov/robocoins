import { useTranslate } from "@kanjou/react"
import { Typography } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"

import CoinBoldIcon from "~icons/solar/star-circle-bold"

import type { PageRootProps } from "#/routes/-components/page"
import type { Avatar } from "#/routes/-constants"
import { Page } from "#/routes/-components/page"
import { UserAvatar } from "#/routes/-components/user-avatar"
import { SpaceBackground } from "#/routes/_authorized/-components/space-background"

import styles from "./student-profile.module.css"

export type StudentProfileRootProps = PageRootProps

export interface StudentProfileIdentityProps {
  name: string
  avatar: Avatar
  avatarRing: string | null
}

export interface StudentProfileBalanceProps {
  balance: number
}

export interface StudentProfileCoursesProps {
  courseNames: string[]
}

const Root = ({ className, ...props }: StudentProfileRootProps) => (
  <Page.Root className={cn(styles.root, className)} {...props} />
)

const Sky = () => (
  <div aria-hidden="true" className={styles.sky}>
    <SpaceBackground className={styles.skyCanvas} variant="profile" />
  </div>
)

const Identity = ({ name, avatar, avatarRing }: StudentProfileIdentityProps) => (
  <article className={styles.identity}>
    <UserAvatar name={name} avatar={avatar} avatarRing={avatarRing} className={styles.avatar} />
    <Typography className={styles.name} variant="subtitle">
      {name}
    </Typography>
  </article>
)

const Balance = ({ balance }: StudentProfileBalanceProps) => {
  const t = useTranslate()

  return (
    <div className={styles.balance}>
      <CoinBoldIcon className={styles.balanceIcon} />
      <p
        className={styles.balanceAmount}
        aria-label={`${t("coins.amount", { count: balance })} ${t("coins.unit", { count: balance })}`}
      >
        <span aria-hidden="true">{t("coins.amount", { count: balance })}</span>
      </p>
    </div>
  )
}

const Courses = ({ courseNames }: StudentProfileCoursesProps) => {
  if (!courseNames.length) return null

  return (
    <section className={styles.section}>
      <div className={styles.courseList}>
        {courseNames.map((courseName) => (
          <span key={courseName} className={styles.courseChip}>
            {courseName}
          </span>
        ))}
      </div>
    </section>
  )
}

export const StudentProfile = { Root, Sky, Identity, Balance, Courses }
