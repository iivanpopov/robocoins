import { Input as InputPrimitive } from '@base-ui/react'

import { cn } from '#/utils/cn'

import styles from './input.module.css'

export interface InputProps extends Omit<InputPrimitive.Props, 'size'> {
  variant?: 'contain'
  size?: 'sm' | 'md' | 'lg'
}

export const Input = (props: InputProps) => {
  const inputProps = { ...props, size: undefined, variant: undefined }

  return (
    <InputPrimitive
      {...inputProps}
      data-ui-size={props.size ?? 'md'}
      className={cn(styles.input, props.className)}
    />
  )
}
