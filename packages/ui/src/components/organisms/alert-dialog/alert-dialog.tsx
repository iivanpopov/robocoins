import type { ComponentProps } from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"

import { cn } from "../../../lib/cn"
import { Button } from "../../atoms/button"

import styles from "./alert-dialog.module.css"

const Root = (props: AlertDialogPrimitive.Root.Props) => <AlertDialogPrimitive.Root {...props} />

const Trigger = (props: AlertDialogPrimitive.Trigger.Props) => (
  <AlertDialogPrimitive.Trigger {...props} />
)

const Portal = (props: AlertDialogPrimitive.Portal.Props) => (
  <AlertDialogPrimitive.Portal {...props} />
)

const Overlay = (props: AlertDialogPrimitive.Backdrop.Props) => (
  <AlertDialogPrimitive.Backdrop {...props} className={cn(styles.overlay, props.className)} />
)

const Content = ({ className, ...popupProps }: AlertDialogPrimitive.Popup.Props) => (
  <Portal>
    <Overlay />
    <AlertDialogPrimitive.Popup {...popupProps} className={cn(styles.content, className)} />
  </Portal>
)

const Header = (props: ComponentProps<"div">) => (
  <div {...props} className={cn(styles.header, props.className)} />
)

const Footer = (props: ComponentProps<"div">) => (
  <div {...props} className={cn(styles.footer, props.className)} />
)

const Media = (props: ComponentProps<"div">) => (
  <div {...props} className={cn(styles.media, props.className)} />
)

const Title = (props: AlertDialogPrimitive.Title.Props) => (
  <AlertDialogPrimitive.Title {...props} className={cn(styles.title, props.className)} />
)

const Description = (props: AlertDialogPrimitive.Description.Props) => (
  <AlertDialogPrimitive.Description
    {...props}
    className={cn(styles.description, props.className)}
  />
)

const Action = (props: ComponentProps<typeof Button>) => <Button {...props} />

const Cancel = ({
  variant = "ghost",
  size = "md",
  ...closeProps
}: AlertDialogPrimitive.Close.Props & Pick<ComponentProps<typeof Button>, "variant" | "size">) => (
  <AlertDialogPrimitive.Close {...closeProps} render={<Button variant={variant} size={size} />} />
)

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
