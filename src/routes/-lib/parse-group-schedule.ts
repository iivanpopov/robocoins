import { WEEKDAY_TRANSLATION_KEYS } from '../-constants/constants'
import { Weekday } from '../-constants/enum'

const WEEKDAY_LABELS = {
  [Weekday.Monday]: 'ПН',
  [Weekday.Tuesday]: 'ВТ',
  [Weekday.Wednesday]: 'СР',
  [Weekday.Thursday]: 'ЧТ',
  [Weekday.Friday]: 'ПТ',
  [Weekday.Saturday]: 'СБ',
  [Weekday.Sunday]: 'НД',
} as const

const WEEKDAYS_BY_LABEL = Object.fromEntries(
  Object.entries(WEEKDAY_LABELS).map(([weekday, label]) => [label, weekday]),
) as Record<keyof typeof WEEKDAY_LABELS, Weekday>

const WEEKDAY_PATTERN = Object.values(WEEKDAY_LABELS).join('|')
const STRICT_TIME_PATTERN = '([01]\\d|2[0-3]):([0-5]\\d)'
const SCHEDULE_TIME_PATTERN = '([01]?\\d|2[0-3]):([0-5]\\d)'

export const GROUP_NAME_PATTERN = new RegExp(`^(${WEEKDAY_PATTERN}) ${STRICT_TIME_PATTERN}$`)
const SCHEDULE_PATTERN = new RegExp(`^(${WEEKDAY_PATTERN})[.,]?\\s+${SCHEDULE_TIME_PATTERN}$`, 'iu')
const LESSON_DURATION_IN_MINUTES = 110

export const parseGroupSchedule = (value: string) => {
  const match = SCHEDULE_PATTERN.exec(value.trim())
  const [, rawWeekday, rawHours, rawMinutes] = match ?? []
  if (!rawWeekday || !rawHours || !rawMinutes)
    return { weekday: undefined, time: value, startMinutes: undefined, durationMinutes: undefined }
  const weekday = WEEKDAYS_BY_LABEL[rawWeekday.toUpperCase() as keyof typeof WEEKDAYS_BY_LABEL]
  const hours = rawHours.padStart(2, '0')
  const startMinutes = Number(rawHours) * 60 + Number(rawMinutes)
  const endMinutes = (startMinutes + LESSON_DURATION_IN_MINUTES) % (24 * 60)
  const endHours = String(Math.floor(endMinutes / 60)).padStart(2, '0')
  const endMinute = String(endMinutes % 60).padStart(2, '0')
  return {
    weekday,
    time: `${hours}:${rawMinutes} – ${endHours}:${endMinute}`,
    startMinutes,
    durationMinutes: LESSON_DURATION_IN_MINUTES,
  }
}

export const formatGroupSchedule = (
  value: string,
  translateWeekday: (key: (typeof WEEKDAY_TRANSLATION_KEYS)[Weekday]) => string,
) => {
  const schedule = parseGroupSchedule(value)
  if (!schedule.weekday) return schedule.time
  return `${translateWeekday(WEEKDAY_TRANSLATION_KEYS[schedule.weekday])}, ${schedule.time}`
}
