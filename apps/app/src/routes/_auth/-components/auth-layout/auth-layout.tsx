import type { ComponentProps } from "react"
import { cn } from "@robocoins/ui/cn"
import { Typography } from "@robocoins/ui/typography"

import { InlineError } from "#/routes/-components/inline-error"

import styles from "./auth-layout.module.css"

const AuthLayoutRoot = (props: ComponentProps<"div">) => (
  <div {...props} className={cn(styles.root, props.className)} />
)

const AuthLayoutForm = (props: ComponentProps<"form">) => (
  <form {...props} className={cn(styles.form, props.className)} />
)

const AuthLayoutTop = (props: ComponentProps<"div">) => (
  <div {...props} className={cn(styles.top, props.className)} />
)

const AuthLayoutBottom = (props: ComponentProps<"div">) => (
  <div {...props} className={cn(styles.bottom, props.className)} />
)

const AuthLayoutFooter = ({ children }: Pick<ComponentProps<"div">, "children">) => (
  <Typography variant="caption" className={styles.footer}>
    {children}
  </Typography>
)

const AuthLayoutTitle = (props: ComponentProps<"h1">) => (
  <h1 {...props} className={cn(styles.title, props.className)} />
)

const AuthLayoutError = (props: ComponentProps<typeof InlineError>) => (
  <InlineError {...props} className={cn(styles.error, props.className)} />
)

export const AuthLayout = {
  Root: AuthLayoutRoot,
  Form: AuthLayoutForm,
  Top: AuthLayoutTop,
  Bottom: AuthLayoutBottom,
  Footer: AuthLayoutFooter,
  Title: AuthLayoutTitle,
  Error: AuthLayoutError,
}
