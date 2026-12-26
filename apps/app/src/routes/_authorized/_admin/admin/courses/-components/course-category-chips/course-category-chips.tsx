import type { ReactNode } from "react"
import { useTranslate } from "@kanjou/react"
import { ChipGroup } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"
import { createContext, use, useMemo } from "react"

import type { CourseCategoryKey } from "#/api/types"
import type { CourseCategoryFilter } from "#/routes/-constants"
import { ThemedChip } from "#/routes/-components/themed-chip"
import { ALL_COURSE_CATEGORIES } from "#/routes/-constants"

import { COURSE_CATEGORIES } from "../../-constants"

import styles from "./course-category-chips.module.css"

interface CourseCategoryChipsContextValue {
  value: CourseCategoryFilter
  onSelect: (category: CourseCategoryFilter) => void
}

const CourseCategoryChipsContext = createContext<CourseCategoryChipsContextValue | null>(null)

const useCourseCategoryChipsContext = () => {
  const context = use(CourseCategoryChipsContext)
  if (!context) {
    throw new Error("CourseCategoryChips components must be used within CourseCategoryChips.Root")
  }
  return context
}

export interface CourseCategoryChipsRootProps<
  TValue extends CourseCategoryFilter = CourseCategoryKey,
> {
  value: TValue
  onSelect: (category: TValue) => void
  className?: string
  children: ReactNode
}

const Root = <TValue extends CourseCategoryFilter = CourseCategoryKey>({
  value,
  onSelect,
  className,
  children,
}: CourseCategoryChipsRootProps<TValue>) => {
  const contextValue = useMemo<CourseCategoryChipsContextValue>(
    () => ({
      value,
      onSelect: (category) => onSelect(category as TValue),
    }),
    [value, onSelect],
  )

  return (
    <CourseCategoryChipsContext.Provider value={contextValue}>
      <ChipGroup.Root className={cn(styles.chips, className)}>{children}</ChipGroup.Root>
    </CourseCategoryChipsContext.Provider>
  )
}

export interface CourseCategoryChipsAllProps {
  count?: number
}

const All = ({ count = 0 }: CourseCategoryChipsAllProps) => {
  const t = useTranslate()
  const context = useCourseCategoryChipsContext()

  return (
    <ChipGroup.Item
      type="button"
      selected={context.value === ALL_COURSE_CATEGORIES}
      onClick={() => context.onSelect(ALL_COURSE_CATEGORIES)}
    >
      {t("admin.courses.filter.all", { count })}
    </ChipGroup.Item>
  )
}

export interface CourseCategoryChipsCategoriesProps {
  counts?: Record<CourseCategoryKey, number>
}

const Categories = ({ counts }: CourseCategoryChipsCategoriesProps) => {
  const t = useTranslate()
  const context = useCourseCategoryChipsContext()

  return (
    <>
      {COURSE_CATEGORIES.map((category) => (
        <ThemedChip
          key={category}
          type="category"
          value={category}
          className={styles.chip}
          selected={context.value === category}
          onClick={() => context.onSelect(category)}
        >
          {t("course.category", { category })}
          {!!counts && <span className={styles.count}>({counts[category]})</span>}
        </ThemedChip>
      ))}
    </>
  )
}

export const CourseCategoryChips = {
  Root,
  All,
  Categories,
}
