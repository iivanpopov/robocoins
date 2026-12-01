import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps } from 'react'

import { cn } from '#/utils/cn'

import styles from './page-layout.module.css'

export type PageLayoutVariant = 'compact' | 'comfortable'

export interface PageLayoutRootProps extends useRender.ComponentProps<'section'> {
  bottomSpace?: boolean
  variant?: PageLayoutVariant
}

export interface PageLayoutHeaderProps extends ComponentProps<'header'> {
  align?: 'start' | 'end'
  centered?: boolean
  size?: 'default' | 'compact'
}

const Root = (props: PageLayoutRootProps) => {
  const elementProps = { ...props }
  delete elementProps.bottomSpace
  delete elementProps.variant
  delete elementProps.render

  return useRender({
    defaultTagName: 'section',
    render: props.render,
    props: {
      ...elementProps,
      className: cn(styles.page, props.bottomSpace && styles['bottom-space'], props.className),
      'data-variant': props.variant ?? 'compact',
    },
  })
}

const Header = ({
  align = 'start',
  centered,
  size = 'default',
  className,
  ...props
}: PageLayoutHeaderProps) => {
  return (
    <header
      className={cn(styles.header, centered && styles.centered, className)}
      data-align={align}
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
