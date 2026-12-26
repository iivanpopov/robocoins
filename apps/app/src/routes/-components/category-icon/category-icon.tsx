import CpuBoldIcon from "~icons/ph/cpu-bold"
import FilePyBoldIcon from "~icons/ph/file-py-bold"
import GameControllerBoldIcon from "~icons/ph/game-controller-bold"
import GlobeBoldIcon from "~icons/ph/globe-bold"
import RocketLaunchBoldIcon from "~icons/ph/rocket-launch-bold"
import ShapesBoldIcon from "~icons/ph/shapes-bold"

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
