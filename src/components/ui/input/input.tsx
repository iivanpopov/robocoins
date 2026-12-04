import { Input as InputPrimitive } from '@base-ui/react'

import { cn } from '#/lib/cn'

import styles from './input.module.css'

export interface InputProps extends Omit<InputPrimitive.Props, 'size'> {
  variant?: 'contain'
  size?: 'sm' | 'md' | 'lg'
}

export const Input = ({ variant: _variant, size = 'md', className, ...props }: InputProps) => {
  return <InputPrimitive {...props} data-ui-size={size} className={cn(styles.input, className)} />
}
