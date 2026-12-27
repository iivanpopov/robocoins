import type { ComponentProps } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react"

import { cn } from "../../../lib/cn"

import styles from "./navbar.module.css"

export interface NavbarProps extends ComponentProps<"nav"> {}

const Root = ({ className, ...props }: NavbarProps) => (
  <nav {...props} className={cn(styles.root, className)} />
)

export interface NavbarItemProps extends ButtonPrimitive.Props {
  active?: boolean
}

const Item = ({ active = false, className, ...props }: NavbarItemProps) => (
  <ButtonPrimitive
    aria-current={active && "page"}
    {...props}
    data-active={active || undefined}
    className={cn(styles.item, className)}
  />
)

export const Navbar = { Root, Item }
