import { useTranslate } from "@kanjou/react"
import { cn } from "@robocoins/ui/cn"

import LightningBoldIcon from "~icons/solar/bolt-bold"
import BookOpenBoldIcon from "~icons/solar/book-2-bold"
import ChatCircleBoldIcon from "~icons/solar/chat-round-bold"
import HandBoldIcon from "~icons/solar/hand-bold"
import HouseBoldIcon from "~icons/solar/home-2-bold"
import LightbulbBoldIcon from "~icons/solar/lightbulb-bold"
import StarBoldIcon from "~icons/solar/star-bold"
import UsersBoldIcon from "~icons/solar/users-group-two-rounded-bold"
import WrenchBoldIcon from "~icons/solar/wrench-bold"

import type { IconComponent } from "#/types/icon-component"

import { useLessonRewards } from "./hooks/use-lesson-rewards"

import recencyStyles from "../reward-recency.module.css"
import styles from "./lesson-rewards.module.css"

const REASON_ICONS: Record<string, IconComponent> = {
  theory: BookOpenBoldIcon,
  practice_completed: WrenchBoldIcon,
  additional_task_completed: LightningBoldIcon,
  activity: HandBoldIcon,
  answer: ChatCircleBoldIcon,
  homework: HouseBoldIcon,
  initiative: LightbulbBoldIcon,
  teamwork: UsersBoldIcon,
}

interface LessonRewardsProps {
  studentId: number
  now: number
}

export const LessonRewards = (props: LessonRewardsProps) => {
  const lessonRewards = useLessonRewards(props)
  const t = useTranslate()

  if (lessonRewards.isError) {
    return <span className={styles.error}>{t("group.rewards.error")}</span>
  }

  if (!lessonRewards.rewards.length) return null

  return (
    <span className={styles.root}>
      {lessonRewards.rewards.map((reward) => {
        const Icon = REASON_ICONS[reward.reason] ?? StarBoldIcon
        const label = t("group.rewards.detail", {
          reason: t.unsafe(`reason.${reward.reason}`),
          count: reward.count,
          date: new Date(reward.latest),
        })

        return (
          <span
            key={reward.reason}
            className={cn(styles.reward, recencyStyles.marker)}
            data-recency={reward.recency}
            title={label}
            role="img"
            aria-label={label}
          >
            <Icon className={styles.icon} />
            <span aria-hidden="true">{reward.count}</span>
          </span>
        )
      })}
    </span>
  )
}
