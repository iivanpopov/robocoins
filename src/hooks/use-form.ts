import type { BaseSyntheticEvent } from "react"
import type { GenericSchema } from "valibot"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { safeParse } from "valibot"

export type UseFormErrors<Values> = Partial<Record<keyof Values, string>>

export interface UseFormOptions<Values extends object, Output = Values> {
  initialValues: Values
  schema?: GenericSchema<Values, Output>
  onChange?: (values: Values) => void
  shouldValidateOnBlur?: boolean
  shouldValidateOnChange?: boolean
  shouldValidateOnMount?: boolean
}

export interface UseFormReturn<Values extends object, Output = Values> {
  values: Values
  errors: UseFormErrors<Values>
  dirty: Partial<Record<keyof Values, boolean>>
  touched: Partial<Record<keyof Values, boolean>>
  isSubmitting: boolean
  clearErrors: (name?: keyof Values) => void
  getValue: <Name extends keyof Values>(name: Name) => Values[Name]
  getValues: () => Values
  handleBlur: (name: keyof Values) => void
  handleChange: <Name extends keyof Values>(name: Name, value: Values[Name]) => void
  handleSubmit: (
    onValid: (values: Output, event?: BaseSyntheticEvent) => unknown,
    onInvalid?: (errors: UseFormErrors<Values>, event?: BaseSyntheticEvent) => unknown,
  ) => (event?: BaseSyntheticEvent) => Promise<void>
  reset: (nextValues?: Partial<Values>) => void
  setError: (name: keyof Values, error: string) => void
}

type ParseFormResult<Values, Output> =
  | { isValid: true; values: Output; errors: UseFormErrors<Values> }
  | { isValid: false; errors: UseFormErrors<Values> }

const isPlainObject = (value: object) => {
  const prototype: unknown = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

const isEqual = (left: unknown, right: unknown): boolean => {
  if (Object.is(left, right)) return true
  if (typeof left !== "object" || typeof right !== "object" || !left || !right) return false
  if (left instanceof Date && right instanceof Date) {
    return Object.is(left.getTime(), right.getTime())
  }
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((item, i) => isEqual(item, right[i]))
  }
  if (!isPlainObject(left) || !isPlainObject(right)) return false

  const leftEntries = Object.entries(left)
  const rightRecord = right as Record<string, unknown>
  return (
    leftEntries.length === Object.keys(rightRecord).length &&
    leftEntries.every(
      ([key, value]) => Object.hasOwn(rightRecord, key) && isEqual(value, rightRecord[key]),
    )
  )
}

const updateFieldError = <Values extends object>(
  prev: UseFormErrors<Values>,
  name: keyof Values,
  error?: string,
): UseFormErrors<Values> => {
  const current = Object.hasOwn(prev, name) ? prev[name] : undefined
  if (current === error) return prev
  if (error === undefined) {
    return Object.fromEntries(
      Object.entries(prev).filter(([key]) => key !== name),
    ) as UseFormErrors<Values>
  }
  return { ...prev, [name]: error }
}

const parseFormValues = <Values extends object, Output>(
  schema: GenericSchema<Values, Output> | undefined,
  values: Values,
): ParseFormResult<Values, Output> => {
  if (!schema) return { isValid: true, values: values as unknown as Output, errors: {} }

  const result = safeParse(schema, values)
  if (result.success) return { isValid: true, values: result.output, errors: {} }

  const errors: UseFormErrors<Values> = {}
  for (const issue of result.issues) {
    const key = issue.path?.[0]?.key
    if (typeof key === "string" && !Object.hasOwn(errors, key)) {
      errors[key as keyof Values] = issue.message
    }
  }

  return { isValid: false, errors }
}

export const useForm = <Values extends object, Output = Values>(
  options: UseFormOptions<Values, Output>,
): UseFormReturn<Values, Output> => {
  const [values, setValues] = useState<Values>(options.initialValues)
  const [errors, setErrors] = useState<UseFormErrors<Values>>({})
  const [dirty, setDirty] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const valuesRef = useRef(values)
  const optionsRef = useRef(options)
  const isSubmittingRef = useRef(false)

  const validateValues = useCallback(
    (nextValues: Values) => parseFormValues(optionsRef.current.schema, nextValues),
    [],
  )

  const handleChange = useCallback(
    <Name extends keyof Values>(name: Name, value: Values[Name]) => {
      const nextValues = { ...valuesRef.current, [name]: value }
      valuesRef.current = nextValues
      setValues(nextValues)
      const isDirty = !isEqual(value, optionsRef.current.initialValues[name])
      setDirty((prev) => (prev[name] === isDirty ? prev : { ...prev, [name]: isDirty }))
      setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }))

      const fieldError = optionsRef.current.shouldValidateOnChange
        ? validateValues(nextValues).errors[name]
        : undefined
      setErrors((prev) => updateFieldError(prev, name, fieldError))

      optionsRef.current.onChange?.(nextValues)
    },
    [validateValues],
  )

  const handleBlur = useCallback(
    (name: keyof Values) => {
      setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }))
      if (!optionsRef.current.shouldValidateOnBlur) return

      const fieldError = validateValues(valuesRef.current).errors[name]
      setErrors((prev) => updateFieldError(prev, name, fieldError))
    },
    [validateValues],
  )

  const setError = useCallback((name: keyof Values, error: string) => {
    setErrors((prev) => updateFieldError(prev, name, error))
  }, [])

  const clearErrors = useCallback((name?: keyof Values) => {
    if (name !== undefined) {
      setErrors((prev) => updateFieldError(prev, name))
      return
    }
    setErrors((prev) => (Object.keys(prev).length ? {} : prev))
  }, [])

  const reset = useCallback((nextValues?: Partial<Values>) => {
    const merged = { ...optionsRef.current.initialValues, ...nextValues }
    valuesRef.current = merged
    setValues(merged)
    setErrors({})
    setDirty({})
    setTouched({})
  }, [])

  const getValue = useCallback(
    <Name extends keyof Values>(name: Name) => valuesRef.current[name],
    [],
  )

  const getValues = useCallback(() => valuesRef.current, [])

  const handleSubmit = useCallback(
    (
      onValid: (submittedValues: Output, event?: BaseSyntheticEvent) => unknown,
      onInvalid?: (formErrors: UseFormErrors<Values>, event?: BaseSyntheticEvent) => unknown,
    ) =>
      async (event?: BaseSyntheticEvent) => {
        event?.preventDefault()
        if (isSubmittingRef.current) return
        isSubmittingRef.current = true
        setIsSubmitting(true)
        try {
          const result = validateValues(valuesRef.current)
          setErrors(result.errors)
          if (!result.isValid) {
            await onInvalid?.(result.errors, event)
            return
          }
          await onValid(result.values, event)
        } finally {
          isSubmittingRef.current = false
          setIsSubmitting(false)
        }
      },
    [validateValues],
  )

  useLayoutEffect(() => {
    optionsRef.current = options
  }, [options])

  useEffect(() => {
    if (!options.shouldValidateOnMount) return
    const result = validateValues(valuesRef.current)
    setErrors(result.errors)
  }, [options.shouldValidateOnMount, validateValues])

  return {
    values,
    errors,
    dirty,
    touched,
    isSubmitting,
    clearErrors,
    getValue,
    getValues,
    handleBlur,
    handleChange,
    handleSubmit,
    reset,
    setError,
  }
}
