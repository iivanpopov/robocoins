import { useNavigate, useRouteContext, type NavigateOptions } from '@tanstack/react-router'

import GearBoldIcon from '~icons/ph/gear-bold'
import GraduationCapBoldIcon from '~icons/ph/graduation-cap-bold'
import HouseBoldIcon from '~icons/ph/house-bold'
import MedalBoldIcon from '~icons/ph/medal-bold'
import PlanetBoldIcon from '~icons/ph/planet-bold'
import StorefrontBoldIcon from '~icons/ph/storefront-bold'
import UsersThreeBoldIcon from '~icons/ph/users-three-bold'

import type { UserRoleKey } from '#/api/types'
import type { IconComponent } from '#/types/icon-component'

import { useResolvedPathname } from '#/routes/-hooks/use-resolved-pathname'
import { getTabViewTransition } from '#/routes/-lib/get-tab-view-transition'

interface NavigationItem {
  to: NonNullable<NavigateOptions['to']>
  path?: NonNullable<NavigateOptions['to']>
  Icon: IconComponent
  label: string
}

const NAVIGATION_ITEMS = {
  admin: [
    { to: '/settings', Icon: GearBoldIcon, label: 'navbar.settings' },
    { to: '/admin', Icon: GraduationCapBoldIcon, label: 'navbar.learning' },
    {
      to: '/admin/people',
      path: '/admin/people/students',
      Icon: UsersThreeBoldIcon,
      label: 'people.title',
    },
    { to: '/admin/catalog', Icon: StorefrontBoldIcon, label: 'navbar.catalog' },
    {
      to: '/admin/achievements',
      Icon: MedalBoldIcon,
      label: 'navbar.achievements',
    },
  ],
  teacher: [
    { to: '/settings', Icon: GearBoldIcon, label: 'navbar.settings' },
    { to: '/group', Icon: UsersThreeBoldIcon, label: 'groups.title' },
  ],
  student: [
    { to: '/settings', Icon: GearBoldIcon, label: 'navbar.settings' },
    { to: '/', Icon: HouseBoldIcon, label: 'navbar.home' },
    { to: '/shop', Icon: PlanetBoldIcon, label: 'navbar.shop' },
  ],
} as const satisfies Record<UserRoleKey, readonly NavigationItem[]>

const getActivePath = (items: readonly NavigationItem[], currentPath: string) => {
  const matches = items
    .map((item) => item.to)
    .filter((to) => {
      if (to === currentPath) return true
      if (to === '/') return false
      return currentPath.startsWith(`${to}/`)
    })
    .sort((first, second) => second.length - first.length)

  return matches[0] ?? currentPath
}

export const useAppNavbar = () => {
  const routeContext = useRouteContext({ from: '/_authorized' })
  const navigate = useNavigate()
  const currentPath = useResolvedPathname()

  const role = routeContext.user?.role ?? 'student'

  const handleNavigate = (to: NonNullable<NavigateOptions['to']>) => {
    const items = NAVIGATION_ITEMS[role]
    const item = items.find((candidate) => candidate.to === to)
    let target: NonNullable<NavigateOptions['to']> = to
    if (item && 'path' in item && item.path) target = item.path
    if (target === currentPath) return

    const currentIndex = items.findIndex((item) => item.to === getActivePath(items, currentPath))
    const nextIndex = items.findIndex((item) => item.to === to)
    const viewTransition = getTabViewTransition(currentIndex, nextIndex)

    return navigate({ to: target, viewTransition })
  }

  const items = NAVIGATION_ITEMS[role]
  const activePath = getActivePath(items, currentPath)

  return { activePath, currentPath, handleNavigate, items }
}
