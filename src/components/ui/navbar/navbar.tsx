import { Button as ButtonPrimitive } from '@base-ui/react'
import { type ComponentProps } from 'react'

import { cn } from '#/utils/cn'

import styles from './navbar.module.css'

export interface NavbarProps extends ComponentProps<'nav'> {}

export const Navbar = ({ className, ...props }: NavbarProps) => {
  return <nav {...props} className={cn(styles.navbar, className)} />
}

export interface NavbarItemProps extends ButtonPrimitive.Props {
  active?: boolean
}

export const NavbarItem = ({ active = false, className, ...props }: NavbarItemProps) => {
  return (
    <ButtonPrimitive
      aria-current={active && 'page'}
      {...props}
      data-active={active}
      className={cn(styles.item, className)}
    />
  )
}
