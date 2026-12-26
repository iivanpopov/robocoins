import type { ComponentProps } from "react"

import CircleNotchBoldIcon from "~icons/ph/circle-notch-bold"

import { cn } from "../../../lib/cn"

import styles from "./loader.module.css"

export interface LoaderProps extends ComponentProps<"div"> {
  grow?: boolean
  label?: string
}

export const Loader = ({ grow, label, className, ...props }: LoaderProps) => {
  const role = label ? "progressbar" : props.role
  const name = label ?? props["aria-label"]

  return (
    <div
      {...props}
      role={role}
      aria-label={name}
      aria-hidden={props["aria-hidden"] ?? (!role && !name ? true : undefined)}
      data-grow={grow || undefined}
      className={cn(styles.root, className)}
    >
      <CircleNotchBoldIcon className={styles.icon} />
    </div>
  )
}
