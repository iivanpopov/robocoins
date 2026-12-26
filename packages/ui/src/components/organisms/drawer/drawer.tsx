import type { ComponentProps } from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { createContext, use, useMemo } from "react"

import { cn } from "../../../lib/cn"

import styles from "./drawer.module.css"

interface DrawerContextValue {
  modal: DrawerPrimitive.Root.Props["modal"]
  showSwipeHandle: boolean
}

const DrawerContext = createContext<DrawerContextValue | null>(null)

const useDrawerContext = () => {
  const context = use(DrawerContext)
  if (!context) throw new Error("Drawer components must be used within Drawer.Root")
  return context
}

export interface DrawerProps extends DrawerPrimitive.Root.Props {
  showSwipeHandle?: boolean
}

const Root = ({
  modal = true,
  showSwipeHandle = false,
  swipeDirection = "down",
  ...props
}: DrawerProps) => {
  const contextValue = useMemo(() => ({ modal, showSwipeHandle }), [modal, showSwipeHandle])

  return (
    <DrawerContext.Provider value={contextValue}>
      <DrawerPrimitive.Root modal={modal} swipeDirection={swipeDirection} {...props} />
    </DrawerContext.Provider>
  )
}

export interface DrawerTriggerProps extends DrawerPrimitive.Trigger.Props {}

const Trigger = (props: DrawerTriggerProps) => <DrawerPrimitive.Trigger {...props} />

export interface DrawerCloseProps extends DrawerPrimitive.Close.Props {}

const Close = (props: DrawerCloseProps) => <DrawerPrimitive.Close {...props} />

export interface DrawerPortalProps extends DrawerPrimitive.Portal.Props {}

const Portal = (props: DrawerPortalProps) => <DrawerPrimitive.Portal {...props} />

export interface DrawerOverlayProps extends DrawerPrimitive.Backdrop.Props {}

const Overlay = ({ className, ...props }: DrawerOverlayProps) => (
  <DrawerPrimitive.Backdrop {...props} className={cn(styles.overlay, className)} />
)

export interface DrawerSwipeHandleProps extends ComponentProps<"div"> {}

const SwipeHandle = ({ className, ...props }: DrawerSwipeHandleProps) => (
  <div aria-hidden="true" {...props} className={cn(styles.swipeHandle, className)} />
)

export interface DrawerContentProps extends DrawerPrimitive.Popup.Props {}

const Content = ({ className, children, ...props }: DrawerContentProps) => {
  const context = useDrawerContext()
  const isModal = context.modal === true

  return (
    <Portal className={styles.portal}>
      {isModal && <Overlay />}
      <DrawerPrimitive.Viewport data-modal={context.modal} className={styles.viewport}>
        <DrawerPrimitive.Popup {...props} className={cn(styles.popup, className)}>
          {context.showSwipeHandle && <SwipeHandle />}
          <DrawerPrimitive.Content className={styles.content}>{children}</DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </Portal>
  )
}

export interface DrawerHeaderProps extends ComponentProps<"div"> {}

const Header = ({ className, ...props }: DrawerHeaderProps) => (
  <div {...props} className={cn(styles.header, className)} />
)

export interface DrawerBodyProps extends ComponentProps<"div"> {}

const Body = ({ className, ...props }: DrawerBodyProps) => (
  <div {...props} className={cn(styles.body, className)} />
)

export interface DrawerFooterProps extends ComponentProps<"div"> {}

const Footer = ({ className, ...props }: DrawerFooterProps) => (
  <div {...props} className={cn(styles.footer, className)} />
)

export interface DrawerTitleProps extends DrawerPrimitive.Title.Props {}

const Title = (props: DrawerTitleProps) => (
  <DrawerPrimitive.Title {...props} className={cn(styles.title, props.className)} />
)

export interface DrawerDescriptionProps extends DrawerPrimitive.Description.Props {}

const Description = ({ className, ...props }: DrawerDescriptionProps) => (
  <DrawerPrimitive.Description {...props} className={cn(styles.description, className)} />
)

export const Drawer = {
  Root,
  Trigger,
  Close,
  Portal,
  Overlay,
  SwipeHandle,
  Content,
  Header,
  Body,
  Footer,
  Title,
  Description,
}
