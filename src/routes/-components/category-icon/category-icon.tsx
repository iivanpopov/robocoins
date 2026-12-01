import type { CourseCategoryKey } from '#/api/types'
import { cn } from '#/utils/cn'

const CATEGORY_ICON: Record<CourseCategoryKey, string> = {
  'game dev': 'i-ph:game-controller-bold',
  embedded: 'i-ph:cpu-bold',
  'no category': 'i-ph:shapes-bold',
  primary: 'i-ph:rocket-launch-bold',
  python: 'i-ph:file-py-bold',
  web: 'i-ph:globe-bold',
}

export interface CategoryIconProps {
  category: CourseCategoryKey
  className?: string
}

export const CategoryIcon = ({ category, className }: CategoryIconProps) => {
  return <span className={cn(CATEGORY_ICON[category], className)} />
}
