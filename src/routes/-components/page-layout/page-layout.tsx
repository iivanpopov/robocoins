import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/cn'

import styles from './page-layout.module.css'

export type PageLayoutVariant = 'compact' | 'comfortable'

export interface PageLayoutRootProps extends useRender.ComponentProps<'section'> {
  hasBottomSpace?: boolean
  variant?: PageLayoutVariant
}

export interface PageLayoutHeaderProps extends ComponentProps<'header'> {
  align?: 'start' | 'end'
  position?: 'default' | 'center'
  size?: 'default' | 'compact'
}

const Root = ({
  hasBottomSpace,
  variant = 'compact',
  className,
  render,
  ...props
}: PageLayoutRootProps) => {
  return useRender({
    defaultTagName: 'section',
    render,
    props: {
      ...props,
      className: cn(styles.page, hasBottomSpace && styles['bottom-space'], className),
      'data-variant': variant,
    },
  })
}

const Header = ({
  align = 'start',
  position = 'default',
  size = 'default',
  className,
  ...props
}: PageLayoutHeaderProps) => {
  return (
    <header
      className={cn(styles.header, className)}
      data-align={align}
      data-position={position}
      data-size={size}
      {...props}
    />
  )
}

const Heading = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div className={cn(styles.heading, className)} {...props} />
}

const Title = (props: ComponentProps<'h1'>) => {
  return <h1 {...props} className={cn(styles.title, props.className)} />
}

const Description = ({ className, ...props }: ComponentProps<'p'>) => {
  return <p className={cn(styles.description, className)} {...props} />
}

const Actions = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div className={cn(styles.actions, className)} {...props} />
}

export const PageLayout = { Root, Header, Heading, Title, Description, Actions }
