import { Button as ButtonPrimitive } from '@base-ui/react'

import { cn } from '#/utils/cn'

import styles from './icon-button.module.css'

export interface IconButtonProps extends ButtonPrimitive.Props {
  variant?: 'contain' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

export const IconButton = (props: IconButtonProps) => {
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
