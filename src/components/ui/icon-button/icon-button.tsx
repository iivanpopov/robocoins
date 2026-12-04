import { Button as ButtonPrimitive } from '@base-ui/react'

import { cn } from '#/lib/cn'

import styles from './icon-button.module.css'

export interface IconButtonProps extends ButtonPrimitive.Props {
  variant?: 'contain' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

export const IconButton = ({
  variant = 'contain',
  size = 'md',
  className,
  ...props
}: IconButtonProps) => {
  return (
    <ButtonPrimitive
      {...props}
      data-ui-size={size}
      className={cn(styles.button, styles[variant], className)}
    />
  )
}
