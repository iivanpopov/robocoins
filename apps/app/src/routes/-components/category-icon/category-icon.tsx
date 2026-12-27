import CpuBoldIcon from "~icons/solar/cpu-bold"
import FilePyBoldIcon from "~icons/solar/file-code-bold"
import GameControllerBoldIcon from "~icons/solar/gamepad-bold"
import GlobeBoldIcon from "~icons/solar/globe-bold"
import RocketLaunchBoldIcon from "~icons/solar/rocket-2-bold"
import ShapesBoldIcon from "~icons/solar/widget-bold"

import type { CourseCategoryKey } from "#/api/types"
import type { IconComponent } from "#/types/icon-component"

const CATEGORY_ICON: Record<CourseCategoryKey, IconComponent> = {
  "game dev": GameControllerBoldIcon,
  embedded: CpuBoldIcon,
  "no category": ShapesBoldIcon,
  primary: RocketLaunchBoldIcon,
  python: FilePyBoldIcon,
  web: GlobeBoldIcon,
}

export interface CategoryIconProps {
  category: CourseCategoryKey
  className?: string
}

export const CategoryIcon = ({ category, className }: CategoryIconProps) => {
  const Icon = CATEGORY_ICON[category]

  return <Icon className={className} />
}
