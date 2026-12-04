import { useCallback, useRef, useState } from 'react'
import * as v from 'valibot'

export interface UseFieldOptions<Value> {
  schema?: v.GenericSchema
  validateOn?: 'change' | 'blur' | 'submit'
  onChange?: (value: Value) => void
  onSubmit?: (value: Value) => void | Promise<void>
}

export interface FieldApi<Value> {
  readonly value: Value
  readonly error: string | undefined
  readonly isDirty: boolean
  readonly isTouched: boolean
  readonly isSubmitting: boolean
  handleChange: (value: Value) => void
  handleBlur: () => void
  handleSubmit: () => Promise<void>
  getValue: () => Value
  setValue: (value: Value) => void
  reset: (value?: Value) => void
  setError: (error: string) => void
  clearError: () => void
}

interface FieldState<Value> {
  value: Value
  initialValue: Value
  error: string | undefined
  isTouched: boolean
  isSubmitting: boolean
}

export const useField = <Value>(
  initialValue: Value,
  options?: UseFieldOptions<Value>,
): FieldApi<Value> => {
  const [state, setState] = useState<FieldState<Value>>({
    value: initialValue,
    initialValue,
    error: undefined,
    isTouched: false,
    isSubmitting: false,
  })
  const stateRef = useRef(state)

  const validateOn = options?.validateOn ?? 'change'

  const update = useCallback((next: FieldState<Value>) => {
    stateRef.current = next
    setState(next)
  }, [])

  const validate = (value: Value) => {
    if (!options?.schema) return undefined
    const result = v.safeParse(options.schema, value)
    if (!result.success) return result.issues[0]?.message
  }

  const handleChange = (value: Value) => {
    const current = stateRef.current
    let error = current.error
    if (validateOn === 'change') error = validate(value)
    if (validateOn === 'submit') error = undefined
    if (!Object.is(current.value, value) || current.error !== error) {
      update({ ...current, value, error })
    }
    options?.onChange?.(value)
  }

  const handleBlur = () => {
    const current = stateRef.current
    const error = validateOn === 'blur' ? validate(current.value) : current.error
    if (!current.isTouched || current.error !== error)
      update({ ...current, isTouched: true, error })
  }

  const handleSubmit = async () => {
    const current = stateRef.current
    if (current.isSubmitting) return

    const error = validate(current.value)
    if (error !== undefined) {
      update({ ...current, isTouched: true, error })
      return
    }

    update({ ...current, isTouched: true, error: undefined, isSubmitting: true })
    try {
      await options?.onSubmit?.(current.value)
    } finally {
      update({ ...stateRef.current, isSubmitting: false })
    }
  }

  const getValue = () => stateRef.current.value
  const setError = (error: string) => update({ ...stateRef.current, error })
  const clearError = () => update({ ...stateRef.current, error: undefined })

  const reset = useCallback(
    (value = stateRef.current.initialValue) => {
      const current = stateRef.current
      if (
        Object.is(current.value, value) &&
        Object.is(current.initialValue, value) &&
        current.error === undefined &&
        !current.isTouched
      )
        return

      update({ ...current, value, initialValue: value, error: undefined, isTouched: false })
    },
    [update],
  )

  return {
    value: state.value,
    error: state.error,
    isDirty: !Object.is(state.value, state.initialValue),
    isTouched: state.isTouched,
    isSubmitting: state.isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    getValue,
    setValue: handleChange,
    setError,
    clearError,
    reset,
  }
}
