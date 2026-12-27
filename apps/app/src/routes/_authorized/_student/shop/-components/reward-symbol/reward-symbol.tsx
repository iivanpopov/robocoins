import { cn } from "@robocoins/ui/cn"

import CubeBoldIcon from "~icons/solar/box-bold"
import ToolboxBoldIcon from "~icons/solar/box-minimalistic-bold"
import CpuBoldIcon from "~icons/solar/cpu-bold"
import CircuitryBoldIcon from "~icons/solar/cpu-bolt-bold"
import KeyboardBoldIcon from "~icons/solar/keyboard-bold"
import StackBoldIcon from "~icons/solar/layers-minimalistic-bold"
import MusicNotesBoldIcon from "~icons/solar/music-notes-bold"
import QuestionBoldIcon from "~icons/solar/question-circle-bold"
import RecordBoldIcon from "~icons/solar/record-bold"
import SwapBoldIcon from "~icons/solar/round-transfer-horizontal-linear"
import StarFourBoldIcon from "~icons/solar/stars-bold"
import StickerBoldIcon from "~icons/solar/sticker-circle-bold"
import UserCircleBoldIcon from "~icons/solar/user-circle-bold"
import DropBoldIcon from "~icons/solar/waterdrop-bold"

import type { RewardResponse } from "#/api/types/RewardResponse"
import type { IconComponent } from "#/types/icon-component"

import styles from "./reward-symbol.module.css"

const REWARD_SYMBOLS: Record<number, IconComponent> = {
  1: QuestionBoldIcon,
  2: StickerBoldIcon,
  3: CircuitryBoldIcon,
  5: CpuBoldIcon,
  6: ToolboxBoldIcon,
  7: MusicNotesBoldIcon,
  8: DropBoldIcon,
  9: SwapBoldIcon,
  10: UserCircleBoldIcon,
  11: StackBoldIcon,
  12: KeyboardBoldIcon,
  13: RecordBoldIcon,
  14: CubeBoldIcon,
}

interface RewardSymbolProps {
  reward: RewardResponse
  className?: string
}

export const RewardSymbol = ({ reward, className }: RewardSymbolProps) => {
  const Icon =
    REWARD_SYMBOLS[reward.id] ?? (reward.type === "privilege" ? StarFourBoldIcon : CubeBoldIcon)

  return <Icon className={cn(styles.symbol, className)} />
}
