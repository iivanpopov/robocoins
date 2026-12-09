import { TARIFF_INPUT_MAX_LENGTH } from '../../-constants/constants'

const TARIFF_VALUE_PATTERN = /^\d+([.,]\d{1,2})?$/

export const isValidTariffValue = (value: string) => {
  if (!value) return true
  if (value.length > TARIFF_INPUT_MAX_LENGTH) return false
  return TARIFF_VALUE_PATTERN.test(value)
}

export const getInvalidTariffReasonKeys = (tariffs: Record<string, string>) => {
  return Object.entries(tariffs)
    .filter(([, value]) => !isValidTariffValue(value))
    .map(([reason]) => reason)
}
