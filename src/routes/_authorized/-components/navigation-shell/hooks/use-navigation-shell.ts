import type { NavigateOptions } from "@tanstack/react-router"
import { useNavigate } from "@tanstack/react-router"

import { useResolvedPathname } from "#/routes/-hooks/use-resolved-pathname"
import { getTabViewTransition } from "#/routes/-lib/get-tab-view-transition"

import type { NavigationItem } from "../lib/get-active-path"
import { getActivePath } from "../lib/get-active-path"

export const useNavigationShell = (items: readonly NavigationItem[]) => {
  const navigate = useNavigate()
  const currentPath = useResolvedPathname()

  const activePath = getActivePath(items, currentPath)

  const handleNavigate = (to: NonNullable<NavigateOptions["to"]>) => {
    const item = items.find((candidate) => candidate.to === to)
    let target: NonNullable<NavigateOptions["to"]> = to
    if (item?.path) target = item.path
    if (target === currentPath) return

    const currentIndex = items.findIndex((candidate) => candidate.to === activePath)
    const nextIndex = items.findIndex((candidate) => candidate.to === to)
    const viewTransition = getTabViewTransition(currentIndex, nextIndex)

    return navigate({ to: target, viewTransition })
  }

  return { activePath, currentPath, handleNavigate }
}
