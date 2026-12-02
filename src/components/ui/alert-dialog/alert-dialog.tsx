import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import type { ComponentProps } from 'react'

import { cn } from '#/utils/cn'

import { Button } from '../button'

import styles from './alert-dialog.module.css'

export const AlertDialog = (props: AlertDialogPrimitive.Root.Props) => {
  return <AlertDialogPrimitive.Root {...props} />
}

export const AlertDialogTrigger = (props: AlertDialogPrimitive.Trigger.Props) => {
  return <AlertDialogPrimitive.Trigger {...props} />
}

export const AlertDialogPortal = (props: AlertDialogPrimitive.Portal.Props) => {
  return <AlertDialogPrimitive.Portal {...props} />
}

export const AlertDialogOverlay = (props: AlertDialogPrimitive.Backdrop.Props) => {
  return (
    <AlertDialogPrimitive.Backdrop {...props} className={cn(styles.overlay, props.className)} />
  )
}

export const AlertDialogContent = (
  props: AlertDialogPrimitive.Popup.Props & { size?: 'default' | 'sm' },
) => {
  const { size = 'default', ...popupProps } = props

  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        {...popupProps}
        data-size={size}
        className={cn(styles.content, props.className)}
      />
    </AlertDialogPortal>
  )
}

export const AlertDialogHeader = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.header, props.className)} />
}

export const AlertDialogFooter = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.footer, props.className)} />
}

export const AlertDialogMedia = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.media, props.className)} />
}

export const AlertDialogTitle = (props: AlertDialogPrimitive.Title.Props) => {
  return <AlertDialogPrimitive.Title {...props} className={cn(styles.title, props.className)} />
}

export const AlertDialogDescription = (props: AlertDialogPrimitive.Description.Props) => {
  return (
    <AlertDialogPrimitive.Description
      {...props}
      className={cn(styles.description, props.className)}
    />
  )
}

export const AlertDialogAction = (props: ComponentProps<typeof Button>) => {
  return <Button {...props} />
}

export const AlertDialogCancel = (
  props: AlertDialogPrimitive.Close.Props & Pick<ComponentProps<typeof Button>, 'variant' | 'size'>,
) => {
  const { variant = 'ghost', size = 'md', ...closeProps } = props

  return (
    <AlertDialogPrimitive.Close {...closeProps} render={<Button variant={variant} size={size} />} />
  )
}
