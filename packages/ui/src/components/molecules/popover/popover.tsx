import type { ComponentProps } from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "../../../lib/cn"

import styles from "./popover.module.css"

export interface PopoverProps extends PopoverPrimitive.Root.Props {}

const Root = (props: PopoverProps) => <PopoverPrimitive.Root {...props} />

export interface PopoverTriggerProps extends PopoverPrimitive.Trigger.Props {}

const Trigger = (props: PopoverTriggerProps) => <PopoverPrimitive.Trigger {...props} />

export interface PopoverCloseProps extends PopoverPrimitive.Close.Props {}

const Close = (props: PopoverCloseProps) => <PopoverPrimitive.Close {...props} />

export interface PopoverContentProps
  extends
    PopoverPrimitive.Popup.Props,
    Pick<PopoverPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset"> {
  variant?: "default" | "hint"
}

const Content = ({
  className,
  variant = "default",
  side = "bottom",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  ...props
}: PopoverContentProps) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Positioner
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      className={styles.positioner}
    >
      <PopoverPrimitive.Popup
        {...props}
        data-variant={variant}
        className={cn(styles.content, className)}
      />
    </PopoverPrimitive.Positioner>
  </PopoverPrimitive.Portal>
)

export interface PopoverHeaderProps extends ComponentProps<"div"> {}

const Header = ({ className, ...props }: PopoverHeaderProps) => (
  <div {...props} className={cn(styles.header, className)} />
)

export interface PopoverTitleProps extends PopoverPrimitive.Title.Props {}

const Title = ({ className, ...props }: PopoverTitleProps) => (
  <PopoverPrimitive.Title {...props} className={cn(styles.title, className)} />
)

export interface PopoverDescriptionProps extends PopoverPrimitive.Description.Props {}

const Description = ({ className, ...props }: PopoverDescriptionProps) => (
  <PopoverPrimitive.Description {...props} className={cn(styles.description, className)} />
)

export const Popover = {
  Root,
  Trigger,
  Close,
  Content,
  Header,
  Title,
  Description,
}
