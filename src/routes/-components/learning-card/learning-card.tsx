import type { ComponentProps } from 'react'

import type { CourseCategoryKey } from '#/api/types'

import {
  Card,
  type CardIndicatorProps,
  type CardRootProps,
  type CardRowProps,
} from '#/components/ui'
import { cn } from '#/lib/cn'

import { CategoryIcon } from '../category-icon'

import styles from './learning-card.module.css'

export interface LearningCardRootProps extends CardRootProps {}

export interface LearningCardRowProps extends CardRowProps {}

export interface LearningCardIconProps extends ComponentProps<'span'> {
  category?: CourseCategoryKey
}

const Icon = ({ category, className, children, ...props }: LearningCardIconProps) => {
  return (
    <Card.Media
      {...props}
      aria-hidden="true"
      data-category={category}
      className={cn(styles.icon, className)}
    >
      {children}
      {!children && !!category && <CategoryIcon category={category} />}
    </Card.Media>
  )
}

export interface LearningCardIndicatorProps extends CardIndicatorProps {}

export const LearningCard = {
  Root: Card.Root,
  Row: Card.Row,
  Icon,
  Content: Card.Content,
  Title: Card.Title,
  Description: Card.Description,
  Meta: Card.Meta,
  Indicator: Card.Indicator,
  Actions: Card.Actions,
}
