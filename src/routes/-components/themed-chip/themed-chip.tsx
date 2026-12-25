import CubeBoldIcon from "~icons/ph/cube-bold"
import StarFourBoldIcon from "~icons/ph/star-four-bold"

import type { CourseCategoryKey } from "#/api/types"
import type { ChipProps } from "#/components/ui"
import { Chip } from "#/components/ui"

import { CategoryIcon } from "../category-icon"

export type ThemedChipType = "default" | "category" | "course" | "reward" | "privilege"

export interface ThemedChipProps extends Omit<ChipProps, "type"> {
  type?: ThemedChipType
  category?: CourseCategoryKey
  value?: string | number
}

export const ThemedChip = ({
  type = "default",
  category,
  value,
  children,
  ...props
}: ThemedChipProps) => {
  const resolvedCategory =
    category ??
    (type === "category" && typeof value === "string" ? (value as CourseCategoryKey) : undefined)

  return (
    <Chip {...props} type="button">
      {!!resolvedCategory && <CategoryIcon category={resolvedCategory} />}
      {type === "reward" && <CubeBoldIcon />}
      {type === "privilege" && <StarFourBoldIcon />}
      {children}
    </Chip>
  )
}
