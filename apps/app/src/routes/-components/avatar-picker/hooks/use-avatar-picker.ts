import { useTranslate } from "@kanjou/react"

import type { Avatar } from "#/routes/-constants"
import { AVATARS } from "#/routes/-constants"

export interface UseAvatarPickerOptions {
  value: Avatar
  onChange: (avatar: Avatar) => void
  isDisabled?: boolean
}

export const useAvatarPicker = (options: UseAvatarPickerOptions) => {
  const t = useTranslate()

  const items = AVATARS.map((avatar, index) => ({
    avatar,
    isSelected: avatar === options.value,
    label: t("avatar-picker.option", { number: index + 1 }),
  }))

  const handleSelect = (avatar: Avatar) => {
    if (options.isDisabled || avatar === options.value) return
    options.onChange(avatar)
  }

  return {
    state: {
      label: t("field.avatar.label"),
      items,
    },
    functions: {
      handleSelect,
    },
  }
}
