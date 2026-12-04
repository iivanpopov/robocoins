import type { CourseCategoryKey } from '#/api/types'
import { Chip, type ChipProps } from '#/components/ui'

import { CategoryIcon } from '../category-icon'

export type ThemedChipType = 'default' | 'category' | 'course' | 'reward' | 'privilege'

export interface ThemedChipProps extends Omit<ChipProps, 'type'> {
  type?: ThemedChipType
  hasIcon?: boolean
  category?: CourseCategoryKey
  value?: string | number
}

export const ThemedChip = ({
  type = 'default',
  hasIcon = true,
  category,
  value,
  children,
  ...props
}: ThemedChipProps) => {
  const resolvedCategory =
    category ??
    (type === 'category' && typeof value === 'string' ? (value as CourseCategoryKey) : undefined)

  return (
    <Chip {...props} type="button">
      {hasIcon && !!resolvedCategory && <CategoryIcon category={resolvedCategory} />}
      {hasIcon && type === 'reward' && <span aria-hidden="true" className="i-ph:cube-bold" />}
      {hasIcon && type === 'privilege' && (
        <span aria-hidden="true" className="i-ph:star-four-bold" />
      )}
      {children}
    </Chip>
  )
}
