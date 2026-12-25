import { useTranslate } from "@kanjou/react"

import type { AvailableAvatarRing, AvatarRing } from "#/routes/-constants"
import { AVATAR_RING_CATALOGUE } from "#/routes/-constants"
import { isAvatarRingAvailable } from "#/routes/-lib/avatar-ring"

const RING_LABEL_KEYS = {
  none: "profile.edit.ring.none",
  outline: "profile.edit.ring.outline",
  double: "profile.edit.ring.double",
  orbital: "profile.edit.ring.orbital",
  star: "profile.edit.ring.star",
} as const

export interface UseEffectPickerOptions {
  value: AvatarRing
  persistedValue: AvatarRing
  onChange: (ring: AvailableAvatarRing) => void
  isDisabled?: boolean
}

export const useEffectPicker = (options: UseEffectPickerOptions) => {
  const t = useTranslate()

  const getStatusLabel = (isLocked: boolean) => {
    if (isLocked) return t("profile.edit.ring.soon")
  }

  const items = AVATAR_RING_CATALOGUE.filter((option) => option.id !== "none").map((option) => ({
    id: option.id,
    label: t(RING_LABEL_KEYS[option.id]),
    isSelected: option.id === options.value,
    isLocked: option.isLocked,
    statusLabel: getStatusLabel(option.isLocked),
  }))

  const handleSelect = (ring: AvatarRing) => {
    if (options.isDisabled || !isAvatarRingAvailable(ring)) return
    if (ring === options.value) {
      options.onChange("none")
      return
    }
    options.onChange(ring)
  }

  return {
    state: {
      label: t("profile.edit.tab.ring"),
      items,
    },
    functions: {
      handleSelect,
    },
  }
}
