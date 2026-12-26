import { useTranslate } from "@kanjou/react"
import { cn } from "@robocoins/ui/cn"

import BookOpenBoldIcon from "~icons/ph/book-open-bold"
import ChatCircleBoldIcon from "~icons/ph/chat-circle-bold"
import HandBoldIcon from "~icons/ph/hand-bold"
import HouseBoldIcon from "~icons/ph/house-bold"
import LightbulbBoldIcon from "~icons/ph/lightbulb-bold"
import LightningBoldIcon from "~icons/ph/lightning-bold"
import StarBoldIcon from "~icons/ph/star-bold"
import UsersBoldIcon from "~icons/ph/users-bold"
import WrenchBoldIcon from "~icons/ph/wrench-bold"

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
