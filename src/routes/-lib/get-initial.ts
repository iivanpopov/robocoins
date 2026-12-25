import { UKRAINIAN_LOCALE } from "../-constants"

export const getInitial = (name: string) =>
  name.trim().charAt(0).toLocaleUpperCase(UKRAINIAN_LOCALE)
