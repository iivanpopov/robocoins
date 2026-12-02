import type { ComponentProps } from 'react'

import { Typography } from '#/components/ui/typography'
import { InlineError } from '#/routes/-components/inline-error'
import { cn } from '#/utils/cn'

import styles from './auth-layout.module.css'

const AuthLayoutRoot = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.root, props.className)} />
}

const AuthLayoutForm = (props: ComponentProps<'form'>) => {
  return <form {...props} className={cn(styles.form, props.className)} />
}

const AuthLayoutTop = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.top, props.className)} />
}

const AuthLayoutBottom = (props: ComponentProps<'div'>) => {
  return <div {...props} className={cn(styles.bottom, props.className)} />
}

const AuthLayoutFooter = (props: Pick<ComponentProps<'div'>, 'children'>) => {
  return (
    <Typography variant="caption" className={styles.footer}>
      {props.children}
    </Typography>
  )
}

const AuthLayoutTitle = (props: ComponentProps<'h1'>) => {
  return <h1 {...props} className={cn(styles.title, props.className)} />
}

const AuthLayoutError = (props: ComponentProps<typeof InlineError>) => {
  return <InlineError {...props} className={cn(styles.error, props.className)} />
}

export const AuthLayout = {
  Root: AuthLayoutRoot,
  Form: AuthLayoutForm,
  Top: AuthLayoutTop,
  Bottom: AuthLayoutBottom,
  Footer: AuthLayoutFooter,
  Title: AuthLayoutTitle,
  Error: AuthLayoutError,
}
