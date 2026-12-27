import { createFileRoute, Outlet } from "@tanstack/react-router"

import SettingsBoldDuotoneIcon from "~icons/solar/settings-bold-duotone"
import StarBoldDuotoneIcon from "~icons/solar/star-bold-duotone"
import UsersGroupRoundedBoldDuotoneIcon from "~icons/solar/users-group-rounded-bold-duotone"

import type { NavigationItem } from "../-components/navigation-shell"
import { NavigationShell } from "../-components/navigation-shell"

const TEACHER_NAVIGATION_ITEMS = [
  { to: "/teacher/settings", Icon: SettingsBoldDuotoneIcon, label: "navbar.settings", tone: "sky" },
  { to: "/group", Icon: UsersGroupRoundedBoldDuotoneIcon, label: "groups.title", tone: "violet" },
  { to: "/reasons", Icon: StarBoldDuotoneIcon, label: "navbar.reasons", tone: "brand" },
] as const satisfies readonly NavigationItem[]

const TeacherNavigationLayout = () => (
  <NavigationShell items={TEACHER_NAVIGATION_ITEMS}>
    <Outlet />
  </NavigationShell>
)

export const Route = createFileRoute("/_authorized/_teacher/_navigation")({
  component: TeacherNavigationLayout,
})
