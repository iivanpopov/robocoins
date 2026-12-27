import BoltBoldDuotoneIcon from "~icons/solar/bolt-bold-duotone"
import BookBoldDuotoneIcon from "~icons/solar/book-bold-duotone"
import ChatRoundDotsBoldDuotoneIcon from "~icons/solar/chat-round-dots-bold-duotone"
import CheckCircleBoldDuotoneIcon from "~icons/solar/check-circle-bold-duotone"
import CodeBoldDuotoneIcon from "~icons/solar/code-bold-duotone"
import DangerCircleBoldDuotoneIcon from "~icons/solar/danger-circle-bold-duotone"
import NotebookBoldDuotoneIcon from "~icons/solar/notebook-bold-duotone"
import Rocket2BoldDuotoneIcon from "~icons/solar/rocket-2-bold-duotone"
import StarBoldDuotoneIcon from "~icons/solar/star-bold-duotone"
import StarsBoldDuotoneIcon from "~icons/solar/stars-bold-duotone"
import UsersGroupRoundedBoldDuotoneIcon from "~icons/solar/users-group-rounded-bold-duotone"

import type { IconComponent } from "#/types/icon-component"

import styles from "./reason-icon.module.css"

const REASON_ICONS: Record<string, IconComponent> = {
  activity: BoltBoldDuotoneIcon,
  homework: NotebookBoldDuotoneIcon,
  teamwork: UsersGroupRoundedBoldDuotoneIcon,
  answer: ChatRoundDotsBoldDuotoneIcon,
  initiative: Rocket2BoldDuotoneIcon,
  theory: BookBoldDuotoneIcon,
  practice_completed: CodeBoldDuotoneIcon,
  additional_task_completed: StarBoldDuotoneIcon,
  discipline: DangerCircleBoldDuotoneIcon,
  discipline_breakdown: DangerCircleBoldDuotoneIcon,
  middle_level_violation: DangerCircleBoldDuotoneIcon,
  serious_violation: DangerCircleBoldDuotoneIcon,
  late: DangerCircleBoldDuotoneIcon,
  incomplete: CheckCircleBoldDuotoneIcon,
  mistake: DangerCircleBoldDuotoneIcon,
}

const REASON_TONES: Record<string, string | undefined> = {
  activity: styles.orange,
  homework: styles.violet,
  teamwork: styles.sky,
  answer: styles.sky,
  initiative: styles.orange,
  theory: styles.sky,
  practice_completed: styles.violet,
  additional_task_completed: styles.brand,
  discipline: styles.error,
  discipline_breakdown: styles.error,
  middle_level_violation: styles.error,
  serious_violation: styles.error,
  late: styles.error,
  incomplete: styles.orange,
  mistake: styles.error,
}

export interface ReasonIconProps {
  reason?: string | null
  tone?: "penalty" | "reward"
}

export const ReasonIcon = ({ reason, tone }: ReasonIconProps) => {
  const key = reason ?? ""

  const Icon = REASON_ICONS[key] ?? StarsBoldDuotoneIcon
  const fallbackTone = tone === "penalty" ? styles.error : styles.success

  return <Icon data-duotone className={REASON_TONES[key] ?? fallbackTone} />
}
