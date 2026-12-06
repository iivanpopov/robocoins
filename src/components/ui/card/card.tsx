import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/cn'

import styles from './card.module.css'

export interface CardRootProps extends useRender.ComponentProps<'div'> {
  size?: 'md' | 'lg'
}

const Root = ({ size = 'md', className, render, ...props }: CardRootProps) => {
  return useRender({
    defaultTagName: 'div',
    render,
    props: {
      ...props,
      'data-size': size,
      className: cn(styles.root, className),
    },
  })
}

export interface CardRowProps extends useRender.ComponentProps<'div'> {
  align?: 'center' | 'start'
}

const Row = ({ align = 'center', render, className, ...props }: CardRowProps) => {
  return useRender({
    defaultTagName: 'div',
    render,
    props: {
      ...props,
      'data-align': align,
      className: cn(styles.row, className),
    },
  })
}

export interface CardMediaProps extends ComponentProps<'span'> {}

const Media = ({ className, ...props }: CardMediaProps) => {
  return <span {...props} className={cn(styles.media, className)} />
}

export interface CardContentProps extends useRender.ComponentProps<'span'> {}

const Content = ({ className, render, ...props }: CardContentProps) => {
  return useRender({
    defaultTagName: 'span',
    render,
    props: { ...props, className: cn(styles.content, className) },
  })
}

export interface CardTitleProps extends useRender.ComponentProps<'span'> {}

const Title = ({ className, render, ...props }: CardTitleProps) => {
  return useRender({
    defaultTagName: 'span',
    render,
    props: { ...props, className: cn(styles.title, className) },
  })
}

export interface CardDescriptionProps extends useRender.ComponentProps<'span'> {}

const Description = ({ className, render, ...props }: CardDescriptionProps) => {
  return useRender({
    defaultTagName: 'span',
    render,
    props: { ...props, className: cn(styles.description, className) },
  })
}

export interface CardMetaProps extends ComponentProps<'span'> {}

const Meta = ({ className, ...props }: CardMetaProps) => {
  return <span {...props} className={cn(styles.meta, className)} />
}

export interface CardIndicatorProps extends ComponentProps<'span'> {
  kind?: 'navigate' | 'expand' | 'select'
}

const Indicator = ({ kind = 'navigate', className, ...props }: CardIndicatorProps) => {
  return (
    <span
      {...props}
      aria-hidden="true"
      data-kind={kind}
      className={cn(
        styles.indicator,
        kind === 'navigate' && 'i-ph:caret-right-bold',
        kind === 'expand' && 'i-ph:caret-down-bold',
        kind === 'select' && 'i-ph:check-bold',
        className,
      )}
    />
  )
}

export interface CardBodyProps extends ComponentProps<'div'> {}

const Body = ({ className, ...props }: CardBodyProps) => {
  return <div {...props} className={cn(styles.body, className)} />
}

export interface CardActionsProps extends ComponentProps<'div'> {}

const Actions = ({ className, ...props }: CardActionsProps) => {
  return <div {...props} className={cn(styles.actions, className)} />
}

export const Card = {
  Root,
  Row,
  Media,
  Content,
  Title,
  Description,
  Meta,
  Indicator,
  Body,
  Actions,
}
