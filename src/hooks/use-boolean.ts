import { useState } from 'react'

export type UseBooleanReturn = [value: boolean, toggle: (isNextValue?: boolean) => void]

export const useBoolean = (initialValue = false): UseBooleanReturn => {
  const [value, setValue] = useState(initialValue)

  const toggle = (isNextValue?: boolean) => {
    setValue((previousValue) => isNextValue ?? !previousValue)
  }

  return [value, toggle]
}
