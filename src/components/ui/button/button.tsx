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
      data-ui-size={size}
      data-variant={variant}
      {...props}
      className={cn(styles.button, className)}
    />
  )
}
