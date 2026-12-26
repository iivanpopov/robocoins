import { TranslateProvider } from "@kanjou/react"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import messages from "virtual:kanjou/uk/student"

import GearBoldIcon from "~icons/ph/gear-bold"
import HouseBoldIcon from "~icons/ph/house-bold"
import PlanetBoldIcon from "~icons/ph/planet-bold"

import { getHomePathByRole } from "#/routes/-lib/get-home-path"

import type { NavigationItem } from "./-components/navigation-shell"
import { NavigationShell } from "./-components/navigation-shell"

const STUDENT_NAVIGATION_ITEMS = [
  { to: "/settings", Icon: GearBoldIcon, label: "navbar.settings" },
  { to: "/", Icon: HouseBoldIcon, label: "navbar.home" },
  { to: "/shop", Icon: PlanetBoldIcon, label: "navbar.shop" },
] as const satisfies readonly NavigationItem[]

const StudentLayout = () => (
  <TranslateProvider messages={messages}>
    <NavigationShell items={STUDENT_NAVIGATION_ITEMS}>
      <Outlet />
    </NavigationShell>
  </TranslateProvider>
)

export const Route = createFileRoute("/_authorized/_student")({
  component: StudentLayout,
  beforeLoad: (props) => {
    if (!props.context.user?.role) return
    if (props.context.user.role === "student") return

    throw redirect({ to: getHomePathByRole(props.context.user.role) })
  },
})
