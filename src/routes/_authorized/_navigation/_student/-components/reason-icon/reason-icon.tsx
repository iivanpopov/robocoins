import BookOpenTextBoldIcon from '~icons/ph/book-open-text-bold'
import ChatCircleDotsBoldIcon from '~icons/ph/chat-circle-dots-bold'
import CheckCircleBoldIcon from '~icons/ph/check-circle-bold'
import CodeBoldIcon from '~icons/ph/code-bold'
import LightningBoldIcon from '~icons/ph/lightning-bold'
import NotebookBoldIcon from '~icons/ph/notebook-bold'
import RocketLaunchBoldIcon from '~icons/ph/rocket-launch-bold'
import SparkleBoldIcon from '~icons/ph/sparkle-bold'
import StarBoldIcon from '~icons/ph/star-bold'
import UsersThreeBoldIcon from '~icons/ph/users-three-bold'
import WarningCircleBoldIcon from '~icons/ph/warning-circle-bold'

import type { IconComponent } from '#/types/icon-component'

import styles from './reason-icon.module.css'

const REASON_ICONS: Record<string, IconComponent> = {
  activity: LightningBoldIcon,
  homework: NotebookBoldIcon,
  teamwork: UsersThreeBoldIcon,
  answer: ChatCircleDotsBoldIcon,
  initiative: RocketLaunchBoldIcon,
  theory: BookOpenTextBoldIcon,
  practice_completed: CodeBoldIcon,
  additional_task_completed: StarBoldIcon,
  discipline: WarningCircleBoldIcon,
  discipline_breakdown: WarningCircleBoldIcon,
  middle_level_violation: WarningCircleBoldIcon,
  serious_violation: WarningCircleBoldIcon,
  late: WarningCircleBoldIcon,
  incomplete: CheckCircleBoldIcon,
  mistake: WarningCircleBoldIcon,
}

const REASON_TONES: Record<string, string | undefined> = {
  theory: styles.theory,
  practice_completed: styles.practice,
  additional_task_completed: styles.additional,
}

export interface ReasonIconProps {
  reason?: string | null
}

export const ReasonIcon = ({ reason }: ReasonIconProps) => {
  const key = reason ?? ''

  const Icon = REASON_ICONS[key] ?? SparkleBoldIcon

  return <Icon className={REASON_TONES[key]} />
}
