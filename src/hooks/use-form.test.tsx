import { act, renderHook } from '@testing-library/react'
import type { BaseSyntheticEvent } from 'react'
import * as v from 'valibot'
import { expect, it, vi } from 'vite-plus/test'

import { type UseFormOptions, useForm } from './use-form'

interface ProfileValues {
  first: string
  last: string
}

const ProfileSchema = v.object({
  first: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, 'first-required'),
    v.minLength(2, 'first-too-short'),
  ),
  last: v.pipe(v.string(), v.trim(), v.minLength(1, 'last-required')),
})

const createDeferred = () => {
  let resolve!: () => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

it('Should initialize with initial values, empty metadata, and idle submit state', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
    }),
  )

  expect(result.current.values).toStrictEqual({ first: 'Ada', last: 'Lovelace' })
  expect(result.current.errors).toStrictEqual({})
  expect(result.current.dirty).toStrictEqual({})
  expect(result.current.touched).toStrictEqual({})
  expect(result.current.isSubmitting).toBe(false)
  expect(result.current.getValue('first')).toBe('Ada')
  expect(result.current.getValues()).toStrictEqual({ first: 'Ada', last: 'Lovelace' })
})

it('Should not validate on mount by default', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
    }),
  )

  expect(result.current.errors).toStrictEqual({})
})

it('Should validate initial values on mount when shouldValidateOnMount is enabled', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
      shouldValidateOnMount: true,
    }),
  )

  expect(result.current.errors).toStrictEqual({
    first: 'first-required',
    last: 'last-required',
  })
})

it('Should validate current values when shouldValidateOnMount switches to true on rerender', () => {
  const { result, rerender } = renderHook(
    (props: UseFormOptions<ProfileValues>) => useForm(props),
    {
      initialProps: {
        initialValues: { first: '', last: '' },
        schema: ProfileSchema,
        shouldValidateOnMount: false,
      },
    },
  )

  expect(result.current.errors).toStrictEqual({})

  rerender({
    initialValues: { first: '', last: '' },
    schema: ProfileSchema,
    shouldValidateOnMount: true,
  })

  expect(result.current.errors).toStrictEqual({
    first: 'first-required',
    last: 'last-required',
  })
})

it('Should update target field value while preserving other fields on handleChange', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
    }),
  )

  act(() => {
    result.current.handleChange('first', 'Grace')
  })

  expect(result.current.values).toStrictEqual({ first: 'Grace', last: 'Lovelace' })
})

it('Should update getValue and getValues synchronously on handleChange', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
    }),
  )

  let immediateFirst = ''
  let immediateValues: ProfileValues | undefined

  act(() => {
    result.current.handleChange('first', 'Grace')
    immediateFirst = result.current.getValue('first')
    immediateValues = result.current.getValues()
  })

  expect(immediateFirst).toBe('Grace')
  expect(immediateValues).toStrictEqual({ first: 'Grace', last: 'Lovelace' })
})

it('Should mark field as dirty and touched on handleChange and clear dirty when reverted to initial value', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
    }),
  )

  act(() => {
    result.current.handleChange('first', 'Grace')
  })

  expect(result.current.dirty).toStrictEqual({ first: true })
  expect(result.current.touched).toStrictEqual({ first: true })

  act(() => {
    result.current.handleChange('first', 'Ada')
  })

  expect(result.current.dirty).toStrictEqual({ first: false })
  expect(result.current.touched).toStrictEqual({ first: true })
})

it('Should clear only the changed field error when shouldValidateOnChange is disabled', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
    }),
  )

  act(() => {
    result.current.setError('first', 'first-required')
    result.current.setError('last', 'last-required')
  })

  act(() => {
    result.current.handleChange('first', 'A')
  })

  expect(result.current.errors).toStrictEqual({ last: 'last-required' })
})

it('Should validate all fields on handleChange when shouldValidateOnChange is enabled', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
      shouldValidateOnChange: true,
    }),
  )

  act(() => {
    result.current.handleChange('first', 'A')
  })

  expect(result.current.errors).toStrictEqual({
    first: 'first-too-short',
    last: 'last-required',
  })

  act(() => {
    result.current.handleChange('first', 'Ada')
    result.current.handleChange('last', 'Lovelace')
  })

  expect(result.current.errors).toStrictEqual({})
})

it('Should update values without errors when schema is omitted and shouldValidateOnChange is enabled', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      shouldValidateOnChange: true,
    }),
  )

  act(() => {
    result.current.handleChange('first', 'Ada')
  })

  expect(result.current.values).toStrictEqual({ first: 'Ada', last: '' })
  expect(result.current.errors).toStrictEqual({})
})

it('Should compute dirty against the latest initialValues after rerender', () => {
  const { result, rerender } = renderHook(
    (props: UseFormOptions<ProfileValues>) => useForm(props),
    {
      initialProps: {
        initialValues: { first: 'Ada', last: 'Lovelace' },
      },
    },
  )

  rerender({
    initialValues: { first: 'Grace', last: 'Hopper' },
  })

  act(() => {
    result.current.handleChange('first', 'Grace')
  })

  expect(result.current.dirty).toStrictEqual({ first: false })
})

it('Should mark field as touched without validating on handleBlur when shouldValidateOnBlur is disabled', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
    }),
  )

  act(() => {
    result.current.handleBlur('first')
  })

  expect(result.current.touched).toStrictEqual({ first: true })
  expect(result.current.errors).toStrictEqual({})
})

it('Should validate only the blurred field on handleBlur when shouldValidateOnBlur is enabled', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
      shouldValidateOnBlur: true,
    }),
  )

  act(() => {
    result.current.handleBlur('first')
  })

  expect(result.current.touched).toStrictEqual({ first: true })
  expect(result.current.errors).toStrictEqual({ first: 'first-required' })
})

it('Should clear blurred field error on handleBlur when value becomes valid without clearing other errors', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: '' },
      schema: ProfileSchema,
      shouldValidateOnBlur: true,
    }),
  )

  act(() => {
    result.current.setError('first', 'manual-error')
    result.current.setError('last', 'last-required')
  })

  act(() => {
    result.current.handleBlur('first')
  })

  expect(result.current.errors).toStrictEqual({ last: 'last-required' })
})

it('Should use updated shouldValidateOnBlur and schema on handleBlur after rerender', () => {
  const StrictSchema = v.object({
    first: v.pipe(v.string(), v.minLength(5, 'first-min-5')),
    last: v.string(),
  })

  const initialProps: UseFormOptions<ProfileValues> = {
    initialValues: { first: 'Ada', last: '' },
    schema: ProfileSchema,
    shouldValidateOnBlur: false,
  }
  const { result, rerender } = renderHook(
    (props: UseFormOptions<ProfileValues>) => useForm(props),
    { initialProps },
  )

  rerender({
    initialValues: { first: 'Ada', last: '' },
    schema: StrictSchema,
    shouldValidateOnBlur: true,
  })

  act(() => {
    result.current.handleBlur('first')
  })

  expect(result.current.errors).toStrictEqual({ first: 'first-min-5' })
})

it('Should set and overwrite field errors without affecting other fields', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
    }),
  )

  act(() => {
    result.current.setError('first', 'first-error')
    result.current.setError('last', 'last-error')
  })

  act(() => {
    result.current.setError('first', 'updated-first-error')
  })

  expect(result.current.errors).toStrictEqual({
    first: 'updated-first-error',
    last: 'last-error',
  })
})

it('Should clear only the specified field error with clearErrors(name)', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
    }),
  )

  act(() => {
    result.current.setError('first', 'first-error')
    result.current.setError('last', 'last-error')
  })

  act(() => {
    result.current.clearErrors('first')
  })

  expect(result.current.errors).toStrictEqual({ last: 'last-error' })

  const errorsBeforeNoop = result.current.errors
  act(() => {
    result.current.clearErrors('first')
  })

  expect(result.current.errors).toBe(errorsBeforeNoop)
})

it('Should clear all errors with clearErrors()', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
    }),
  )

  act(() => {
    result.current.setError('first', 'first-error')
    result.current.setError('last', 'last-error')
  })

  act(() => {
    result.current.clearErrors()
  })

  expect(result.current.errors).toStrictEqual({})
})

it('Should reset values to initial values and clear errors, dirty, and touched', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
    }),
  )

  act(() => {
    result.current.handleChange('first', 'Grace')
    result.current.setError('last', 'last-error')
  })

  act(() => {
    result.current.reset()
  })

  expect(result.current.values).toStrictEqual({ first: 'Ada', last: 'Lovelace' })
  expect(result.current.getValues()).toStrictEqual({ first: 'Ada', last: 'Lovelace' })
  expect(result.current.errors).toStrictEqual({})
  expect(result.current.dirty).toStrictEqual({})
  expect(result.current.touched).toStrictEqual({})
})

it('Should merge partial values over initial values on reset(nextValues)', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
    }),
  )

  act(() => {
    result.current.handleChange('last', 'Changed')
    result.current.setError('first', 'first-error')
  })

  act(() => {
    result.current.reset({ first: 'Grace' })
  })

  expect(result.current.values).toStrictEqual({ first: 'Grace', last: 'Lovelace' })
  expect(result.current.errors).toStrictEqual({})
  expect(result.current.dirty).toStrictEqual({})
  expect(result.current.touched).toStrictEqual({})
})

it('Should reset to updated initialValues after rerender', () => {
  const { result, rerender } = renderHook(
    (props: UseFormOptions<ProfileValues>) => useForm(props),
    {
      initialProps: {
        initialValues: { first: 'Ada', last: 'Lovelace' },
      },
    },
  )

  rerender({
    initialValues: { first: 'Grace', last: 'Hopper' },
  })

  act(() => {
    result.current.reset()
  })

  expect(result.current.values).toStrictEqual({ first: 'Grace', last: 'Hopper' })
})

it('Should prevent default event on handleSubmit and work when called without an event', async () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
    }),
  )

  const preventDefault = vi.fn()
  const syntheticEvent = { preventDefault } as unknown as BaseSyntheticEvent
  const onValid = vi.fn()

  await act(async () => {
    await result.current.handleSubmit(onValid)(syntheticEvent)
  })

  expect(preventDefault).toHaveBeenCalledTimes(1)
  expect(onValid).toHaveBeenCalledWith({ first: 'Ada', last: 'Lovelace' }, syntheticEvent)

  await act(async () => {
    await result.current.handleSubmit(onValid)()
  })

  expect(onValid).toHaveBeenCalledTimes(2)
  expect(onValid).toHaveBeenLastCalledWith({ first: 'Ada', last: 'Lovelace' }, undefined)
})

it('Should submit raw values to onValid when schema is omitted', async () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '  Ada  ', last: 'Lovelace' },
    }),
  )
  const onValid = vi.fn()

  await act(async () => {
    await result.current.handleSubmit(onValid)()
  })

  expect(onValid).toHaveBeenCalledWith({ first: '  Ada  ', last: 'Lovelace' }, undefined)
  expect(result.current.errors).toStrictEqual({})
})

it('Should pass schema-transformed values to onValid and clear stale errors', async () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '  Ada  ', last: '  Lovelace  ' },
      schema: ProfileSchema,
    }),
  )
  const onValid = vi.fn()

  act(() => {
    result.current.setError('first', 'stale-error')
  })

  await act(async () => {
    await result.current.handleSubmit(onValid)()
  })

  expect(onValid).toHaveBeenCalledWith({ first: 'Ada', last: 'Lovelace' }, undefined)
  expect(result.current.errors).toStrictEqual({})
})

it('Should populate first issue per field, call onInvalid, and skip onValid when validation fails', async () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
    }),
  )
  const onValid = vi.fn()
  const onInvalid = vi.fn()
  const syntheticEvent = { preventDefault: vi.fn() } as unknown as BaseSyntheticEvent

  await act(async () => {
    await result.current.handleSubmit(onValid, onInvalid)(syntheticEvent)
  })

  expect(onValid).not.toHaveBeenCalled()
  expect(onInvalid).toHaveBeenCalledWith(
    { first: 'first-required', last: 'last-required' },
    syntheticEvent,
  )
  expect(result.current.errors).toStrictEqual({
    first: 'first-required',
    last: 'last-required',
  })

  await act(async () => {
    await result.current.handleSubmit(onValid)()
  })

  expect(onValid).not.toHaveBeenCalled()
})

it('Should skip onValid and call onInvalid when schema fails with a root-level issue', async () => {
  const RootCheckSchema = v.pipe(
    v.object({ first: v.string(), last: v.string() }),
    v.check((input) => input.first !== input.last, 'names-must-differ'),
  )

  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Ada' },
      schema: RootCheckSchema,
    }),
  )
  const onValid = vi.fn()
  const onInvalid = vi.fn()

  await act(async () => {
    await result.current.handleSubmit(onValid, onInvalid)()
  })

  expect(onValid).not.toHaveBeenCalled()
  expect(onInvalid).toHaveBeenCalledWith({}, undefined)
})

it('Should submit the latest values updated synchronously before handleSubmit', async () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
    }),
  )
  const onValid = vi.fn()

  await act(async () => {
    result.current.handleChange('first', 'Ada')
    result.current.handleChange('last', 'Lovelace')
    await result.current.handleSubmit(onValid)()
  })

  expect(onValid).toHaveBeenCalledWith({ first: 'Ada', last: 'Lovelace' }, undefined)
})

it('Should toggle isSubmitting across async onValid and reset it on rejection', async () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: 'Ada', last: 'Lovelace' },
      schema: ProfileSchema,
    }),
  )

  const successDeferred = createDeferred()
  let submitPromise: Promise<void> | undefined

  act(() => {
    submitPromise = result.current.handleSubmit(() => successDeferred.promise)()
  })

  expect(result.current.isSubmitting).toBe(true)

  await act(async () => {
    successDeferred.resolve()
    await submitPromise
  })

  expect(result.current.isSubmitting).toBe(false)

  const failureDeferred = createDeferred()
  let rejectedError: unknown

  act(() => {
    submitPromise = result.current
      .handleSubmit(() => failureDeferred.promise)()
      .catch((error) => {
        rejectedError = error
      })
  })

  expect(result.current.isSubmitting).toBe(true)

  await act(async () => {
    failureDeferred.reject(new Error('network-failed'))
    await submitPromise
  })

  expect(result.current.isSubmitting).toBe(false)
  expect(rejectedError).toBeInstanceOf(Error)
})

it('Should toggle isSubmitting across async onInvalid and reset it on rejection', async () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
    }),
  )

  const successDeferred = createDeferred()
  let submitPromise: Promise<void> | undefined

  act(() => {
    submitPromise = result.current.handleSubmit(vi.fn(), () => successDeferred.promise)()
  })

  expect(result.current.isSubmitting).toBe(true)

  await act(async () => {
    successDeferred.resolve()
    await submitPromise
  })

  expect(result.current.isSubmitting).toBe(false)

  const failureDeferred = createDeferred()
  let rejectedError: unknown

  act(() => {
    submitPromise = result.current
      .handleSubmit(vi.fn(), () => failureDeferred.promise)()
      .catch((error) => {
        rejectedError = error
      })
  })

  expect(result.current.isSubmitting).toBe(true)

  await act(async () => {
    failureDeferred.reject(new Error('invalid-handler-failed'))
    await submitPromise
  })

  expect(result.current.isSubmitting).toBe(false)
  expect(rejectedError).toBeInstanceOf(Error)
})

it('Should map nested object and array schema issues to their top-level field key', async () => {
  const NestedSchema = v.object({
    tariffs: v.record(v.string(), v.pipe(v.string(), v.minLength(1, 'tariff-required'))),
    teacherIds: v.array(v.pipe(v.number(), v.minValue(1, 'teacher-id-invalid'))),
  })

  const { result } = renderHook(() =>
    useForm({
      initialValues: {
        tariffs: { bonus: '' },
        teacherIds: [0],
      },
      schema: NestedSchema,
    }),
  )

  const onValid = vi.fn()

  await act(async () => {
    await result.current.handleSubmit(onValid)()
  })

  expect(onValid).not.toHaveBeenCalled()
  expect(result.current.errors).toStrictEqual({
    tariffs: 'tariff-required',
    teacherIds: 'teacher-id-invalid',
  })
})

it('Should mark touched without errors on handleBlur when schema is omitted and shouldValidateOnBlur is enabled', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      shouldValidateOnBlur: true,
    }),
  )

  act(() => {
    result.current.handleBlur('first')
  })

  expect(result.current.touched).toStrictEqual({ first: true })
  expect(result.current.errors).toStrictEqual({})
})

it('Should validate the latest value updated synchronously before handleBlur', () => {
  const { result } = renderHook(() =>
    useForm<ProfileValues>({
      initialValues: { first: '', last: '' },
      schema: ProfileSchema,
      shouldValidateOnBlur: true,
    }),
  )

  act(() => {
    result.current.handleChange('first', 'A')
    result.current.handleBlur('first')
  })

  expect(result.current.errors).toStrictEqual({ first: 'first-too-short' })
})

it('Should invoke the latest onChange callback with next values on handleChange', () => {
  const firstOnChange = vi.fn()
  const secondOnChange = vi.fn()

  const { result, rerender } = renderHook(
    (props: UseFormOptions<ProfileValues>) => useForm(props),
    {
      initialProps: {
        initialValues: { first: 'Ada', last: 'Lovelace' },
        onChange: firstOnChange,
      },
    },
  )

  act(() => {
    result.current.handleChange('first', 'Grace')
  })

  expect(firstOnChange).toHaveBeenCalledWith({ first: 'Grace', last: 'Lovelace' })

  rerender({
    initialValues: { first: 'Ada', last: 'Lovelace' },
    onChange: secondOnChange,
  })

  act(() => {
    result.current.handleChange('last', 'Hopper')
  })

  expect(firstOnChange).toHaveBeenCalledTimes(1)
  expect(secondOnChange).toHaveBeenCalledWith({ first: 'Grace', last: 'Hopper' })
})

it('Should use updated schema and shouldValidateOnChange after rerender', async () => {
  const StrictSchema = v.object({
    first: v.pipe(v.string(), v.minLength(5, 'first-min-5')),
    last: v.string(),
  })

  const initialProps: UseFormOptions<ProfileValues> = {
    initialValues: { first: 'Ada', last: 'Lovelace' },
    schema: ProfileSchema,
    shouldValidateOnChange: false,
  }
  const { result, rerender } = renderHook(
    (props: UseFormOptions<ProfileValues>) => useForm(props),
    { initialProps },
  )

  rerender({
    initialValues: { first: 'Ada', last: 'Lovelace' },
    schema: StrictSchema,
    shouldValidateOnChange: true,
  })

  act(() => {
    result.current.handleChange('first', 'Ada')
  })

  expect(result.current.errors).toStrictEqual({ first: 'first-min-5' })

  const onValid = vi.fn()
  await act(async () => {
    await result.current.handleSubmit(onValid)()
  })

  expect(onValid).not.toHaveBeenCalled()
})

it('Should keep stable method references across rerenders and state updates', () => {
  const { result, rerender } = renderHook(
    (props: UseFormOptions<ProfileValues>) => useForm(props),
    {
      initialProps: {
        initialValues: { first: 'Ada', last: 'Lovelace' },
        schema: ProfileSchema,
      },
    },
  )

  const initialMethods = {
    clearErrors: result.current.clearErrors,
    getValue: result.current.getValue,
    getValues: result.current.getValues,
    handleBlur: result.current.handleBlur,
    handleChange: result.current.handleChange,
    handleSubmit: result.current.handleSubmit,
    reset: result.current.reset,
    setError: result.current.setError,
  }

  act(() => {
    result.current.handleChange('first', 'Grace')
  })

  rerender({
    initialValues: { first: 'Grace', last: 'Hopper' },
    schema: ProfileSchema,
  })

  expect(result.current.clearErrors).toBe(initialMethods.clearErrors)
  expect(result.current.getValue).toBe(initialMethods.getValue)
  expect(result.current.getValues).toBe(initialMethods.getValues)
  expect(result.current.handleBlur).toBe(initialMethods.handleBlur)
  expect(result.current.handleChange).toBe(initialMethods.handleChange)
  expect(result.current.handleSubmit).toBe(initialMethods.handleSubmit)
  expect(result.current.reset).toBe(initialMethods.reset)
  expect(result.current.setError).toBe(initialMethods.setError)
})
