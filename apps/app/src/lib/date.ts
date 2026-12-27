const DAY_DURATION = 86_400_000
const KYIV_TIME_ZONE = "Europe/Kyiv"

interface ZonedParts {
  year: string
  month: string
  day: string
  hour: string
  minute: string
  second: string
}

const partsFormatters = new Map<string, Intl.DateTimeFormat>()

const getPartsFormatter = (timeZone: string) => {
  const existing = partsFormatters.get(timeZone)
  if (existing) return existing

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
  partsFormatters.set(timeZone, formatter)

  return formatter
}

const formatZonedParts = (epoch: number, timeZone: string): ZonedParts => {
  const parts = getPartsFormatter(timeZone).formatToParts(new Date(epoch))
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  }
}

const NAIVE_ISO_DATE_TIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/

export const parseDateEpoch = (value: string | number) => {
  if (typeof value === "number") return value
  return Date.parse(NAIVE_ISO_DATE_TIME_REGEX.test(value) ? `${value}Z` : value)
}

export const getKyivDate = (value: string | number) => {
  const parts = formatZonedParts(parseDateEpoch(value), KYIV_TIME_ZONE)

  return `${parts.year}-${parts.month}-${parts.day}`
}

export const getKyivWeekday = (value: string | number) =>
  new Date(Date.parse(getKyivDate(value))).getUTCDay()

export const kyivWallClockToEpoch = (date: string, hour: number, minute: number) => {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number)
  const wallClock = Date.UTC(year, month - 1, day, hour, minute)

  const offsetAt = (epoch: number) => {
    const parts = formatZonedParts(epoch, KYIV_TIME_ZONE)
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    )

    return asUtc - epoch
  }

  let epoch = wallClock - offsetAt(wallClock)
  epoch = wallClock - offsetAt(epoch)

  return epoch
}

export const getISOWeek = (date: string) => {
  const target = new Date(`${date}T00:00:00Z`)
  const targetDay = (target.getUTCDay() + 6) % 7
  target.setUTCDate(target.getUTCDate() - targetDay + 3)

  const jan4 = new Date(Date.UTC(target.getUTCFullYear(), 0, 4))
  const jan4Day = (jan4.getUTCDay() + 6) % 7
  jan4.setUTCDate(jan4.getUTCDate() - jan4Day + 3)

  return 1 + Math.round((target.getTime() - jan4.getTime()) / (7 * DAY_DURATION))
}
