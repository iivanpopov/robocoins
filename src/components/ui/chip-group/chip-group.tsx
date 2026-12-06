import type { ComponentProps } from 'react'

import { cn } from '#/lib/cn'

import { Chip, type ChipProps } from '../chip'

import styles from './chip-group.module.css'

export interface ChipGroupRootProps extends ComponentProps<'div'> {
  wrap?: boolean
}

const Root = ({ wrap = false, className, ...props }: ChipGroupRootProps) => {
  return (
    <div role="group" {...props} className={cn(styles.group, wrap && styles.wrap, className)} />
  )
}

export interface ChipGroupItemProps extends ChipProps {}

const Item = ({ className, ...props }: ChipGroupItemProps) => {
  return <Chip {...props} className={cn(styles.item, className)} />
}

export const ChipGroup = {
  Root,
  Item,
}
