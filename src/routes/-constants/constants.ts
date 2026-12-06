import type { CourseCategoryKey } from '#/api/types'

import type { Weekday } from './enum'

export const UKRAINIAN_LOCALE = 'uk-UA'
export const DID_REGISTER_STORAGE_KEY = 'did_register'
export const LAST_LOG_ON_STORAGE_KEY = 'lastLogOn'
export const STORAGE_YEAR_TTL_IN_MS = 60 * 60 * 24 * 365 * 1000

export const ALL_COURSE_CATEGORIES = 'all'
export type CourseCategoryFilter = CourseCategoryKey | typeof ALL_COURSE_CATEGORIES

export const AVATARS = [
  'skull',
  'alien-monster',
  'devil',
  'robot',
  'cold',
  'dreamy',
  'frog',
  'star-struck',
  'cat',
] as const
export type Avatar = (typeof AVATARS)[number]

export const AVATAR_RING_CATALOGUE = [
  { id: 'none', isLocked: false },
  { id: 'outline', isLocked: false },
  { id: 'double', isLocked: false },
  { id: 'orbital', isLocked: true },
  { id: 'star', isLocked: true },
] as const

export type AvatarRingOption = (typeof AVATAR_RING_CATALOGUE)[number]
export type AvatarRing = AvatarRingOption['id']
export type AvailableAvatarRing = Extract<AvatarRingOption, { isLocked: false }>['id']

export const WEEKDAY_TRANSLATION_KEYS = {
  Monday: 'weekday.monday',
  Tuesday: 'weekday.tuesday',
  Wednesday: 'weekday.wednesday',
  Thursday: 'weekday.thursday',
  Friday: 'weekday.friday',
  Saturday: 'weekday.saturday',
  Sunday: 'weekday.sunday',
} as const satisfies Record<Weekday, string>

export const WEEKDAYS = [
  WEEKDAY_TRANSLATION_KEYS.Monday,
  WEEKDAY_TRANSLATION_KEYS.Tuesday,
  WEEKDAY_TRANSLATION_KEYS.Wednesday,
  WEEKDAY_TRANSLATION_KEYS.Thursday,
  WEEKDAY_TRANSLATION_KEYS.Friday,
  WEEKDAY_TRANSLATION_KEYS.Saturday,
  WEEKDAY_TRANSLATION_KEYS.Sunday,
] as const
