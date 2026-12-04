import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/cn'

import { Button } from '../button'

import styles from './alert-dialog.module.css'

const Root = (props: AlertDialogPrimitive.Root.Props) => {
  return <AlertDialogPrimitive.Root {...props} />
}

const Trigger = (props: AlertDialogPrimitive.Trigger.Props) => {
  return <AlertDialogPrimitive.Trigger {...props} />
}

const Portal = (props: AlertDialogPrimitive.Portal.Props) => {
  return <AlertDialogPrimitive.Portal {...props} />
}

const Overlay = (props: AlertDialogPrimitive.Backdrop.Props) => {
  return (
    <AlertDialogPrimitive.Backdrop {...props} className={cn(styles.overlay, props.className)} />
  )
}

const Content = ({
  size = 'default',
  className,
  ...popupProps
}: AlertDialogPrimitive.Popup.Props & { size?: 'default' | 'sm' }) => {
  return (
    <Portal>
      <Overlay />
      <AlertDialogPrimitive.Popup
        {...popupProps}
        data-size={size}
        className={cn(styles.content, className)}
      />
    </Portal>
  )
}

const Header = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.header, props.className)} />
}

const Footer = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.footer, props.className)} />
}

const Media = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.media, props.className)} />
}

const Title = (props: AlertDialogPrimitive.Title.Props) => {
  return <AlertDialogPrimitive.Title {...props} className={cn(styles.title, props.className)} />
}

const Description = (props: AlertDialogPrimitive.Description.Props) => {
  return (
    <AlertDialogPrimitive.Description
      {...props}
      className={cn(styles.description, props.className)}
    />
  )
}

const Action = (props: ComponentProps<typeof Button>) => {
  return <Button {...props} />
}

const Cancel = ({
  variant = 'ghost',
  size = 'md',
  ...closeProps
}: AlertDialogPrimitive.Close.Props & Pick<ComponentProps<typeof Button>, 'variant' | 'size'>) => {
  return (
    <AlertDialogPrimitive.Close {...closeProps} render={<Button variant={variant} size={size} />} />
  )
}

export const AlertDialog = {
  Root,
  Trigger,
  Portal,
  Overlay,
  Content,
  Header,
  Footer,
  Media,
  Title,
  Description,
  Action,
  Cancel,
}
