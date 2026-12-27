import { TranslateProvider } from "@kanjou/react"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import messages from "virtual:kanjou/uk/student"

import Bag4BoldDuotoneIcon from "~icons/solar/bag-4-bold-duotone"
import Home2BoldDuotoneIcon from "~icons/solar/home-2-bold-duotone"
import SettingsBoldDuotoneIcon from "~icons/solar/settings-bold-duotone"

import { getHomePathByRole } from "#/routes/-lib/get-home-path"

import type { NavigationItem } from "./-components/navigation-shell"
import { NavigationShell } from "./-components/navigation-shell"

const STUDENT_NAVIGATION_ITEMS = [
  { to: "/settings", Icon: SettingsBoldDuotoneIcon, label: "navbar.settings", tone: "sky" },
  { to: "/", Icon: Home2BoldDuotoneIcon, label: "navbar.home", tone: "brand" },
  { to: "/shop", Icon: Bag4BoldDuotoneIcon, label: "navbar.shop", tone: "violet" },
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
