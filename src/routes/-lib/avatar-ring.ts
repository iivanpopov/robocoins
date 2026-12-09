import {
  AVATAR_RING_CATALOGUE,
  type AvatarRing,
  type AvailableAvatarRing,
} from '../-constants/constants'

export const isAvatarRing = (value: string | null | undefined): value is AvatarRing => {
  return AVATAR_RING_CATALOGUE.some((option) => option.id === value)
}

export const isAvatarRingAvailable = (ring: AvatarRing): ring is AvailableAvatarRing => {
  return AVATAR_RING_CATALOGUE.some((option) => option.id === ring && !option.isLocked)
}
