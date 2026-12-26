import { cn } from "@robocoins/ui/cn"

import CircuitryBoldIcon from "~icons/ph/circuitry-bold"
import CpuBoldIcon from "~icons/ph/cpu-bold"
import CubeBoldIcon from "~icons/ph/cube-bold"
import DropBoldIcon from "~icons/ph/drop-bold"
import KeyboardBoldIcon from "~icons/ph/keyboard-bold"
import MusicNotesBoldIcon from "~icons/ph/music-notes-bold"
import QuestionBoldIcon from "~icons/ph/question-bold"
import RecordBoldIcon from "~icons/ph/record-bold"
import StackBoldIcon from "~icons/ph/stack-bold"
import StarFourBoldIcon from "~icons/ph/star-four-bold"
import StickerBoldIcon from "~icons/ph/sticker-bold"
import SwapBoldIcon from "~icons/ph/swap-bold"
import ToolboxBoldIcon from "~icons/ph/toolbox-bold"
import UserCircleBoldIcon from "~icons/ph/user-circle-bold"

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
