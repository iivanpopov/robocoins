import { TranslateProvider } from "@kanjou/react"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import messages from "virtual:kanjou/uk/admin"

import MedalRibbonsStarBoldDuotoneIcon from "~icons/solar/medal-ribbons-star-bold-duotone"
import SettingsBoldDuotoneIcon from "~icons/solar/settings-bold-duotone"
import ShopBoldDuotoneIcon from "~icons/solar/shop-bold-duotone"
import SquareAcademicCapBoldDuotoneIcon from "~icons/solar/square-academic-cap-bold-duotone"
import UsersGroupRoundedBoldDuotoneIcon from "~icons/solar/users-group-rounded-bold-duotone"

import { getHomePathByRole } from "#/routes/-lib/get-home-path"

import type { NavigationItem } from "./-components/navigation-shell"
import { NavigationShell } from "./-components/navigation-shell"

const ADMIN_NAVIGATION_ITEMS = [
  { to: "/admin/settings", Icon: SettingsBoldDuotoneIcon, label: "navbar.settings", tone: "sky" },
  { to: "/admin", Icon: SquareAcademicCapBoldDuotoneIcon, label: "navbar.learning", tone: "brand" },
  {
    to: "/admin/people",
    path: "/admin/people/students",
    Icon: UsersGroupRoundedBoldDuotoneIcon,
    label: "people.title",
    tone: "violet",
  },
  { to: "/admin/catalog", Icon: ShopBoldDuotoneIcon, label: "navbar.catalog", tone: "orange" },
  {
    to: "/admin/achievements",
    Icon: MedalRibbonsStarBoldDuotoneIcon,
    label: "navbar.achievements",
    tone: "green",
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
