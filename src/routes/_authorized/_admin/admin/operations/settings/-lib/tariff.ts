import { TARIFF_INPUT_MAX_LENGTH } from '../../-constants'

const TARIFF_VALUE_PATTERN = /^\d+([.,]\d{1,2})?$/

export const isValidTariffValue = (value: string) => {
  const trimmed = value.trim()
  if (!trimmed) return true
  if (trimmed.length > TARIFF_INPUT_MAX_LENGTH) return false
  return TARIFF_VALUE_PATTERN.test(trimmed)
}

export const getInvalidTariffReasonKeys = (tariffs: Record<string, string>) => {
  return Object.entries(tariffs)
    .filter(([, value]) => !isValidTariffValue(value))
    .map(([reason]) => reason)
}
