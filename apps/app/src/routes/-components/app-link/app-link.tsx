import type { ComponentProps } from "react"
import { cn } from "@robocoins/ui/cn"
import { createLink } from "@tanstack/react-router"

import styles from "./app-link.module.css"

type _LinkProps = ComponentProps<"a">

const _Link = ({ className, ...props }: _LinkProps) => (
  <a {...props} className={cn(styles.link, className)} />
)

export const AppLink = createLink(_Link)
