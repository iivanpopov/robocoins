import { Button as ButtonPrimitive } from '@base-ui/react'

import { cn } from '#/lib/cn'

import styles from './button.module.css'

export interface ButtonProps extends ButtonPrimitive.Props {
  variant?: 'contain' | 'ghost' | 'link'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = ({ variant = 'contain', size = 'md', className, ...props }: ButtonProps) => {
  return (
    <ButtonPrimitive
      {...props}
      data-ui-size={size}
      className={cn(styles.button, styles[variant], className)}
    />
  )
}
