import { useState } from 'react'

export interface StateRef<Value> {
  (node: Value): void
  current: Value
  state?: Value
}

const createRefState = <Value>(
  initialValue: Value | undefined,
  setState: (value: Value) => void,
) => {
  let temp = initialValue
  const ref = (value: Value) => {
    if (temp === value) return
    temp = value
    setState(temp)
  }

  Object.defineProperty(ref, 'current', {
    get() {
      return temp
    },
    set(value: Value) {
      if (temp === value) return
      temp = value
      setState(temp)
    },
    configurable: true,
    enumerable: true,
  })

  return ref as StateRef<Value>
}

export const useRefState = <Value>(initialValue?: Value) => {
  const [state, setState] = useState<Value | undefined>(initialValue)
  const [ref] = useState(() => createRefState<Value>(initialValue, setState))
  // eslint-disable-next-line react/immutability
  ref.state = state
  return ref
}
