import type { ChipProps } from "@robocoins/ui"
import { Chip } from "@robocoins/ui"

import CubeBoldIcon from "~icons/solar/box-bold"
import StarFourBoldIcon from "~icons/solar/stars-bold"

import type { CourseCategoryKey } from "#/api/types"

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
