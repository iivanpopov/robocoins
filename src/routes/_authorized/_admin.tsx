import { TranslateProvider } from "@kanjou/react"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import messages from "virtual:kanjou/uk/admin"

import GearBoldIcon from "~icons/ph/gear-bold"
import GraduationCapBoldIcon from "~icons/ph/graduation-cap-bold"
import MedalBoldIcon from "~icons/ph/medal-bold"
import StorefrontBoldIcon from "~icons/ph/storefront-bold"
import UsersThreeBoldIcon from "~icons/ph/users-three-bold"

import { getHomePathByRole } from "#/routes/-lib/get-home-path"

import type { NavigationItem } from "./-components/navigation-shell"
import { NavigationShell } from "./-components/navigation-shell"

const ADMIN_NAVIGATION_ITEMS = [
  { to: "/admin/settings", Icon: GearBoldIcon, label: "navbar.settings" },
  { to: "/admin", Icon: GraduationCapBoldIcon, label: "navbar.learning" },
  {
    to: "/admin/people",
    path: "/admin/people/students",
    Icon: UsersThreeBoldIcon,
    label: "people.title",
  },
  { to: "/admin/catalog", Icon: StorefrontBoldIcon, label: "navbar.catalog" },
  {
    to: "/admin/achievements",
    Icon: MedalBoldIcon,
    label: "navbar.achievements",
  },
] as const satisfies readonly NavigationItem[]

const AdminLayout = () => (
  <TranslateProvider messages={messages}>
    <NavigationShell items={ADMIN_NAVIGATION_ITEMS}>
      <Outlet />
    </NavigationShell>
  </TranslateProvider>
)

export const Route = createFileRoute("/_authorized/_admin")({
  component: AdminLayout,
  beforeLoad: (props) => {
    if (!props.context.user?.role) return
    if (props.context.user.role === "admin") return

    throw redirect({ to: getHomePathByRole(props.context.user.role) })
  },
})
