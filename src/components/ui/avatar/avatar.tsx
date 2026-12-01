import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { ComponentProps } from 'react'

import { cn } from '#/utils/cn'

import styles from './avatar.module.css'

export interface AvatarProps extends AvatarPrimitive.Root.Props {
  size?: 'sm' | 'md' | 'lg'
}

export const Avatar = ({ className, size = 'md', ...props }: AvatarProps) => {
  return (
    <AvatarPrimitive.Root
      {...props}
      data-slot="avatar"
      data-size={size}
      className={cn(styles.avatar, className)}
    />
  )
}

export const AvatarImage = ({ className, ...props }: AvatarPrimitive.Image.Props) => {
  return (
    <AvatarPrimitive.Image
      draggable={false}
      {...props}
      data-slot="avatar-image"
      className={cn(styles.image, className)}
    />
  )
}

export const AvatarFallback = ({ className, ...props }: AvatarPrimitive.Fallback.Props) => {
  return (
    <AvatarPrimitive.Fallback
      {...props}
      data-slot="avatar-fallback"
      className={cn(styles.fallback, className)}
    />
  )
}

export const AvatarBadge = ({ className, ...props }: ComponentProps<'span'>) => {
  return <span {...props} data-slot="avatar-badge" className={cn(styles.badge, className)} />
}

export const AvatarGroup = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div {...props} data-slot="avatar-group" className={cn(styles.group, className)} />
}

export const AvatarGroupCount = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div {...props} data-slot="avatar-group-count" className={cn(styles.count, className)} />
}
