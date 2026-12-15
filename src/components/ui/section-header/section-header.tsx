import type { ComponentProps } from 'react'

import { useRender } from '@base-ui/react/use-render'

import { cn } from '#/lib/cn'

import styles from './section-header.module.css'

export interface SectionHeaderRootProps extends useRender.ComponentProps<'header'> {
  align?: 'start' | 'center'
}

const Root = ({ align = 'center', className, render, ...props }: SectionHeaderRootProps) => {
  return useRender({
    defaultTagName: 'header',
    render,
    props: {
      ...props,
      'data-align': align,
      className: cn(styles.root, className),
    },
  })
}

export interface SectionHeaderHeadingProps extends ComponentProps<'div'> {}

const Heading = ({ className, ...props }: SectionHeaderHeadingProps) => {
  return <div {...props} className={cn(styles.heading, className)} />
}

export interface SectionHeaderTitleProps extends useRender.ComponentProps<'h2'> {
  size?: 'sm' | 'md'
}

const Title = ({ size = 'md', className, render, ...props }: SectionHeaderTitleProps) => {
  return useRender({
    defaultTagName: 'h2',
    render,
    props: {
      ...props,
      'data-size': size,
      className: cn(styles.title, className),
    },
  })
}

export interface SectionHeaderDescriptionProps extends ComponentProps<'p'> {}

const Description = ({ className, ...props }: SectionHeaderDescriptionProps) => {
  return <p {...props} className={cn(styles.description, className)} />
}

export interface SectionHeaderActionProps extends useRender.ComponentProps<'div'> {}

const Action = ({ className, render, ...props }: SectionHeaderActionProps) => {
  return useRender({
    defaultTagName: 'div',
    render,
    props: {
      ...props,
      className: cn(styles.action, className),
    },
  })
}

export const SectionHeader = {
  Root,
  Heading,
  Title,
  Description,
  Action,
}
