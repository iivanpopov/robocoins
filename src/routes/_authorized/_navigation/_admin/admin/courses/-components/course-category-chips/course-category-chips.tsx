import { useTranslate } from '@kanjou/react'

import type { CourseCategoryKey } from '#/api/types'
import { cn } from '#/lib/cn'
import { ThemedChip } from '#/routes/-components'
import { ALL_COURSE_CATEGORIES, type CourseCategoryFilter } from '#/routes/-constants'

import { COURSE_CATEGORIES } from '../../-constants'

import styles from './course-category-chips.module.css'

export interface CourseCategoryChipsProps {
  value: CourseCategoryFilter
  onSelect: (category: CourseCategoryFilter) => void
  counts?: Record<CourseCategoryKey, number>
  allCount?: number
  shouldShowAll?: boolean
  className?: string
}

export const CourseCategoryChips = ({
  value,
  onSelect,
  counts,
  allCount = 0,
  shouldShowAll = false,
  className,
}: CourseCategoryChipsProps) => {
  const t = useTranslate()

  return (
    <div className={cn(styles.chips, className)}>
      {shouldShowAll && (
        <ThemedChip
          hasIcon={false}
          selected={value === ALL_COURSE_CATEGORIES}
          onClick={() => onSelect(ALL_COURSE_CATEGORIES)}
        >
          {t('admin.courses.filter.all', { count: allCount })}
        </ThemedChip>
      )}
      {COURSE_CATEGORIES.map((category) => (
        <ThemedChip
          key={category}
          type="category"
          value={category}
          className={styles.chip}
          selected={value === category}
          onClick={() => onSelect(category)}
        >
          {t('course.category', { category })}
          {!!counts && <span className={styles.count}>({counts[category]})</span>}
        </ThemedChip>
      ))}
    </div>
  )
}
