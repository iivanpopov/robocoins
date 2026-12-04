import { useRender } from '@base-ui/react/use-render'
import { useTranslate } from '@kanjou/react'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/cn'

import { UserAvatar, type UserAvatarProps } from '../user-avatar'

import styles from './user-card.module.css'

export interface UserCardRootProps extends useRender.ComponentProps<'div'> {
  isSelected?: boolean
}

const Root = ({ isSelected, className, render, ...props }: UserCardRootProps) => {
  return useRender({
    defaultTagName: 'div',
    render,
    props: { ...props, 'data-selected': isSelected, className: cn(styles.root, className) },
  })
}

const Avatar = ({ size = 'lg', ...props }: UserAvatarProps) => {
  return <UserAvatar {...props} size={size} />
}

export interface UserCardContentProps extends useRender.ComponentProps<'span'> {}

const Content = ({ className, render, ...props }: UserCardContentProps) => {
  return useRender({
    defaultTagName: 'span',
    render,
    props: { ...props, className: cn(styles.content, className) },
  })
}

const Name = ({ className, ...props }: ComponentProps<'span'>) => {
  return <span {...props} className={cn(styles.name, className)} />
}

const Description = ({ className, ...props }: ComponentProps<'span'>) => {
  return <span {...props} className={cn(styles.description, className)} />
}

const Meta = ({ className, ...props }: ComponentProps<'span'>) => {
  return <span {...props} className={cn(styles.meta, className)} />
}

export interface UserCardBalanceProps extends ComponentProps<'span'> {
  value: number
}

const Balance = ({ value, className, ...props }: UserCardBalanceProps) => {
  const t = useTranslate()

  return (
    <span
      {...props}
      className={cn(styles.balance, className)}
      aria-label={`${t('coins.amount', { count: value })} ${t('coins.unit', { count: value })}`}
    >
      <span aria-hidden="true" className={cn('i-ph:coin-bold', styles['balance-icon'])} />
      <span aria-hidden="true">{t('coins.amount', { count: value })}</span>
    </span>
  )
}

const Indicator = ({ className, ...props }: ComponentProps<'span'>) => {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cn('i-ph:caret-right-bold', styles.indicator, className)}
    />
  )
}

export const UserCard = { Root, Avatar, Content, Name, Description, Meta, Balance, Indicator }
