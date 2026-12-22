import type { UserRoleKey } from "#/api/types"

const SETTINGS_PATH_BY_ROLE = {
  admin: "/admin/settings",
  student: "/settings",
  teacher: "/teacher/settings",
} as const satisfies Record<UserRoleKey, string>

export const getSettingsPathByRole = (role?: UserRoleKey) => {
  if (!role) return "/settings"
  return SETTINGS_PATH_BY_ROLE[role] ?? "/settings"
}
