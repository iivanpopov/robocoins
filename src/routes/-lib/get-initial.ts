import { UKRAINIAN_LOCALE } from '../-constants/constants'

export const getInitial = (name: string) => {
  return name.trim().charAt(0).toLocaleUpperCase(UKRAINIAN_LOCALE)
}
