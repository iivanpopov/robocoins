import type { ReactTranslate } from "@kanjou/react"
import type { NavigateOptions } from "@tanstack/react-router"

import type { IconComponent } from "#/types/icon-component"

export interface NavigationItem {
  to: NonNullable<NavigateOptions["to"]>
  path?: NonNullable<NavigateOptions["to"]>
  Icon: IconComponent
  label: Parameters<ReactTranslate>[0]
}

export const getActivePath = (items: readonly NavigationItem[], currentPath: string) => {
  const matches = items
    .map((item) => item.to)
    .filter((to) => {
      if (to === currentPath) return true
      if (to === "/") return false
      return currentPath.startsWith(`${to}/`)
    })
    .toSorted((first, second) => second.length - first.length)

  return matches[0] ?? currentPath
}
