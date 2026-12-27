import type { CourseCategoryKey } from "#/api/types"

export const UKRAINIAN_LOCALE = "uk-UA"
export const DID_REGISTER_STORAGE_KEY = "did_register"
export const LAST_LOG_ON_STORAGE_KEY = "lastLogOn"
export const GOAL_PROGRESS_STORAGE_KEY = "robocoins-goal-progress"
export const REGISTER_DRAFT_STORAGE_KEY = "registerDraft"
export const STORAGE_YEAR_TTL_IN_MS = 60 * 60 * 24 * 365 * 1000

export const ALL_COURSE_CATEGORIES = "all"
export type CourseCategoryFilter = CourseCategoryKey | typeof ALL_COURSE_CATEGORIES

export const AVATARS = [
  "skull",
  "alien-monster",
  "devil",
  "robot",
  "cold",
  "dreamy",
  "frog",
  "star-struck",
  "cat",
] as const
export type Avatar = (typeof AVATARS)[number]

export const DEFAULT_AVATAR_EMOTIONS = {
  skull: "neutral",
  "alien-monster": "smile",
  devil: "smirk",
  robot: "grin",
  cold: "shivering",
  dreamy: "smile",
  frog: "happy",
  "star-struck": "excited",
  cat: "smile",
} as const satisfies Record<Avatar, string>

export const AVATAR_RING_CATALOGUE = [
  { id: "none", isLocked: false },
  { id: "outline", isLocked: false },
  { id: "double", isLocked: false },
  { id: "orbital", isLocked: true },
  { id: "star", isLocked: true },
] as const

export type AvatarRingOption = (typeof AVATAR_RING_CATALOGUE)[number]
export type AvatarRing = AvatarRingOption["id"]
export type AvailableAvatarRing = Extract<AvatarRingOption, { isLocked: false }>["id"]

export const Weekday = {
  Monday: "Monday",
  Tuesday: "Tuesday",
  Wednesday: "Wednesday",
  Thursday: "Thursday",
  Friday: "Friday",
  Saturday: "Saturday",
  Sunday: "Sunday",
} as const

export type Weekday = (typeof Weekday)[keyof typeof Weekday]

export const WEEKDAY_TRANSLATION_KEYS = {
  Monday: "weekday.monday",
  Tuesday: "weekday.tuesday",
  Wednesday: "weekday.wednesday",
  Thursday: "weekday.thursday",
  Friday: "weekday.friday",
  Saturday: "weekday.saturday",
  Sunday: "weekday.sunday",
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
