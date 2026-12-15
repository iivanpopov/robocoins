import type { ComponentProps } from 'react'

import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'

import { cn } from '#/lib/cn'

import styles from './avatar.module.css'

export interface AvatarProps extends AvatarPrimitive.Root.Props {
  size?: 'sm' | 'md' | 'lg'
}

const Root = ({ className, size = 'md', ...props }: AvatarProps) => {
  return (
    <AvatarPrimitive.Root
      {...props}
      data-slot="avatar"
      data-size={size}
      className={cn(styles.avatar, className)}
    />
  )
}

const Image = ({ className, ...props }: AvatarPrimitive.Image.Props) => {
  return (
    <AvatarPrimitive.Image
      draggable={false}
      {...props}
      data-slot="avatar-image"
      className={cn(styles.image, className)}
    />
  )
}

const Fallback = ({ className, ...props }: AvatarPrimitive.Fallback.Props) => {
  return (
    <AvatarPrimitive.Fallback
      {...props}
      data-slot="avatar-fallback"
      className={cn(styles.fallback, className)}
    />
  )
}

const Badge = ({ className, ...props }: ComponentProps<'span'>) => {
  return <span {...props} data-slot="avatar-badge" className={cn(styles.badge, className)} />
}

const Group = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div {...props} data-slot="avatar-group" className={cn(styles.group, className)} />
}

const GroupCount = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div {...props} data-slot="avatar-group-count" className={cn(styles.count, className)} />
}

export const Avatar = {
  Root,
  Image,
  Fallback,
  Badge,
  Group,
  GroupCount,
}
