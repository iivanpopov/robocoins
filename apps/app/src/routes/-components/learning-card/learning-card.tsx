import type { CardIndicatorProps, CardRootProps, CardRowProps } from "@robocoins/ui"
import type { ComponentProps } from "react"
import { Card } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"

import type { CourseCategoryKey } from "#/api/types"

import { CategoryIcon } from "../category-icon"

import styles from "./learning-card.module.css"

export interface LearningCardRootProps extends CardRootProps {}

export interface LearningCardRowProps extends CardRowProps {}

export interface LearningCardIconProps extends ComponentProps<"span"> {
  category?: CourseCategoryKey
}

const Icon = ({ category, className, children, ...props }: LearningCardIconProps) => (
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
