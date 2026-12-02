import { Button as ButtonPrimitive } from '@base-ui/react'

import { cn } from '#/utils/cn'

import styles from './button.module.css'

export interface ButtonProps extends ButtonPrimitive.Props {
  variant?: 'contain' | 'ghost' | 'link'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = (props: ButtonProps) => {
  const variant = props.variant ?? 'contain'
  const buttonProps = { ...props, size: undefined, variant: undefined }

  return (
    <ButtonPrimitive
      {...buttonProps}
      data-ui-size={props.size ?? 'md'}
      className={cn(styles.button, styles[variant], props.className)}
    />
  )
}
