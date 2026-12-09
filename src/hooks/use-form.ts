import { type BaseSyntheticEvent, useCallback, useEffect, useRef, useState } from 'react'
import { type GenericSchema, safeParse } from 'valibot'

export type UseFormErrors<Values> = Partial<Record<keyof Values, string>>

export interface UseFormOptions<Values extends object> {
  initialValues: Values
  schema?: GenericSchema<Values, unknown>
  onChange?: (values: Values) => void
  shouldValidateOnBlur?: boolean
  shouldValidateOnChange?: boolean
  shouldValidateOnMount?: boolean
}

export interface UseFormReturn<Values extends object> {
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
    onValid: (values: Values, event?: BaseSyntheticEvent) => unknown,
    onInvalid?: (errors: UseFormErrors<Values>, event?: BaseSyntheticEvent) => unknown,
  ) => (event?: BaseSyntheticEvent) => Promise<void>
  reset: (nextValues?: Partial<Values>) => void
  setError: (name: keyof Values, error: string) => void
}

const parseFormValues = <Values extends object>(
  schema: GenericSchema<Values, unknown> | undefined,
  values: Values,
): { isValid: boolean; values: Values; errors: UseFormErrors<Values> } => {
  if (!schema) return { isValid: true, values, errors: {} }

  const result = safeParse(schema, values)
  if (result.success)
    return { isValid: true, values: result.output as unknown as Values, errors: {} }

  const errors: UseFormErrors<Values> = {}
  for (const issue of result.issues) {
    const key = issue.path?.[0]?.key
    if (typeof key === 'string' && !(key in errors)) {
      errors[key as keyof Values] = issue.message
    }
  }

  return { isValid: false, values: {} as Values, errors }
}

export const useForm = <Values extends object>(
  options: UseFormOptions<Values>,
): UseFormReturn<Values> => {
  const [values, setValues] = useState<Values>(options.initialValues)
  const [errors, setErrors] = useState<UseFormErrors<Values>>({})
  const [dirty, setDirty] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const valuesRef = useRef(values)
  valuesRef.current = values

  const initialValuesRef = useRef(options.initialValues)
  initialValuesRef.current = options.initialValues

  const schemaRef = useRef(options.schema)
  schemaRef.current = options.schema

  const onChangeRef = useRef(options.onChange)
  onChangeRef.current = options.onChange

  const shouldValidateOnBlurRef = useRef(options.shouldValidateOnBlur ?? false)
  shouldValidateOnBlurRef.current = options.shouldValidateOnBlur ?? false

  const shouldValidateOnChangeRef = useRef(options.shouldValidateOnChange ?? false)
  shouldValidateOnChangeRef.current = options.shouldValidateOnChange ?? false

  const validateValues = useCallback((nextValues: Values) => {
    return parseFormValues(schemaRef.current, nextValues)
  }, [])

  const handleChange = useCallback(
    <Name extends keyof Values>(name: Name, value: Values[Name]) => {
      const nextValues = { ...valuesRef.current, [name]: value }
      valuesRef.current = nextValues
      setValues(nextValues)
      setDirty((prev) => ({
        ...prev,
        [name]: value !== initialValuesRef.current[name],
      }))
      setTouched((prev) => ({ ...prev, [name]: true }))

      if (shouldValidateOnChangeRef.current) {
        const result = validateValues(nextValues)
        setErrors(result.errors)
      } else {
        setErrors((prev) => {
          if (!(name in prev)) return prev
          const next = { ...prev }
          delete next[name]
          return next
        })
      }

      onChangeRef.current?.(nextValues)
    },
    [validateValues],
  )

  const handleBlur = useCallback(
    (name: keyof Values) => {
      setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }))
      if (!shouldValidateOnBlurRef.current) return

      const result = validateValues(valuesRef.current)
      setErrors((prev) => {
        const fieldError = result.errors[name]
        if (fieldError === prev[name]) return prev
        if (fieldError === undefined) {
          const next = { ...prev }
          delete next[name]
          return next
        }
        return { ...prev, [name]: fieldError }
      })
    },
    [validateValues],
  )

  const setError = useCallback((name: keyof Values, error: string) => {
    setErrors((prev) => ({ ...prev, [name]: error }))
  }, [])

  const clearErrors = useCallback((name?: keyof Values) => {
    if (name !== undefined) {
      setErrors((prev) => {
        if (!(name in prev)) return prev
        const next = { ...prev }
        delete next[name]
        return next
      })
      return
    }
    setErrors({})
  }, [])

  const reset = useCallback((nextValues?: Partial<Values>) => {
    const merged = { ...initialValuesRef.current, ...nextValues }
    valuesRef.current = merged
    setValues(merged)
    setErrors({})
    setDirty({})
    setTouched({})
  }, [])

  const getValue = useCallback(<Name extends keyof Values>(name: Name) => {
    return valuesRef.current[name]
  }, [])

  const getValues = useCallback(() => valuesRef.current, [])

  const handleSubmit = useCallback(
    (
      onValid: (submittedValues: Values, event?: BaseSyntheticEvent) => unknown,
      onInvalid?: (formErrors: UseFormErrors<Values>, event?: BaseSyntheticEvent) => unknown,
    ) => {
      return async (event?: BaseSyntheticEvent) => {
        event?.preventDefault()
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
          setIsSubmitting(false)
        }
      }
    },
    [validateValues],
  )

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
