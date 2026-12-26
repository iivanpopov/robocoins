import type { AvailableAvatarRing, AvatarRing } from "../-constants"
import { AVATAR_RING_CATALOGUE } from "../-constants"

export const isAvatarRing = (value: string | null | undefined): value is AvatarRing =>
  AVATAR_RING_CATALOGUE.some((option) => option.id === value)

export const isAvatarRingAvailable = (ring: AvatarRing): ring is AvailableAvatarRing =>
  AVATAR_RING_CATALOGUE.some((option) => option.id === ring && !option.isLocked)
