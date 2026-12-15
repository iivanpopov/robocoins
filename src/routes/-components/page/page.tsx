import type { ComponentProps } from 'react'

import { useRender } from '@base-ui/react/use-render'

import { cn } from '#/lib/cn'

import styles from './page.module.css'

export type PageRootProps = useRender.ComponentProps<'section'>

export interface PageHeaderProps extends ComponentProps<'header'> {
  align?: 'start' | 'end'
  position?: 'default' | 'center'
  size?: 'default' | 'compact'
}

const Root = ({ className, render, ...props }: PageRootProps) => {
  return useRender({
    defaultTagName: 'section',
    render,
    props: {
      ...props,
      className: cn(styles.page, className),
    },
  })
}

const Header = ({
  align = 'start',
  position = 'default',
  size = 'default',
  className,
  ...props
}: PageHeaderProps) => {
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
  return <p {...props} className={cn(styles.description, className)} />
}

const Actions = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div className={cn(styles.actions, className)} {...props} />
}

export const Page = { Root, Header, Heading, Title, Description, Actions }
