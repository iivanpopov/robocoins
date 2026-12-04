import { Button as ButtonPrimitive } from '@base-ui/react'
import { type ComponentProps } from 'react'

import { cn } from '#/lib/cn'

import styles from './navbar.module.css'

export interface NavbarProps extends ComponentProps<'nav'> {}

const Root = ({ className, ...props }: NavbarProps) => {
  return <nav {...props} className={cn(styles.navbar, className)} />
}

export interface NavbarItemProps extends ButtonPrimitive.Props {
  active?: boolean
}

const Item = ({ active = false, className, ...props }: NavbarItemProps) => {
  return (
    <ButtonPrimitive
      aria-current={active && 'page'}
      {...props}
      data-active={active}
      className={cn(styles.item, className)}
    />
  )
}

export const Navbar = { Root, Item }
