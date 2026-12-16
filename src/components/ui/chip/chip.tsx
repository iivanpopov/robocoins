import { Button as ButtonPrimitive } from '@base-ui/react'

import { cn } from '#/lib/cn'

import styles from './chip.module.css'

export interface ChipProps extends ButtonPrimitive.Props {
  selected?: boolean
  size?: 'md' | 'lg'
  tone?: 'brand' | 'error'
}

export const Chip = ({
  selected = false,
  size = 'md',
  tone = 'brand',
  className,
  children,
  ...props
}: ChipProps) => {
  return (
    <ButtonPrimitive
      {...props}
      aria-pressed={selected}
      data-size={size}
      data-tone={tone}
      className={cn(styles.chip, className)}
    >
      {children}
    </ButtonPrimitive>
  )
}
