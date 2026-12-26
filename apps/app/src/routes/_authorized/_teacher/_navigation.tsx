import { createFileRoute, Outlet } from "@tanstack/react-router"

import GearBoldIcon from "~icons/ph/gear-bold"
import StarBoldIcon from "~icons/ph/star-bold"
import UsersThreeBoldIcon from "~icons/ph/users-three-bold"

import type { NavigationItem } from "../-components/navigation-shell"
import { NavigationShell } from "../-components/navigation-shell"

const TEACHER_NAVIGATION_ITEMS = [
  { to: "/teacher/settings", Icon: GearBoldIcon, label: "navbar.settings" },
  { to: "/group", Icon: UsersThreeBoldIcon, label: "groups.title" },
  { to: "/reasons", Icon: StarBoldIcon, label: "navbar.reasons" },
] as const satisfies readonly NavigationItem[]

const TeacherNavigationLayout = () => (
  <NavigationShell items={TEACHER_NAVIGATION_ITEMS}>
    <Outlet />
  </NavigationShell>
)

export const Route = createFileRoute("/_authorized/_teacher/_navigation")({
  component: TeacherNavigationLayout,
})
