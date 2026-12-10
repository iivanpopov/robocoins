import { expect, it } from 'vite-plus/test'

import { cn } from './cn'

it('Should return empty string when called with no arguments or only falsy values', () => {
  expect(cn()).toBe('')

  const falsyValues = ['', false, null, undefined, 0, 0n]

  falsyValues.forEach((value) => {
    expect(cn(value)).toBe('')
  })
})

it('Should join string arguments and ignore falsy values', () => {
  expect(cn('btn', '', false, 'btn-primary', null, undefined, 'active')).toBe(
    'btn btn-primary active',
  )
})

it('Should convert truthy numbers and bigints to class names', () => {
  expect(cn('item', 1, 0, 42n, 0n)).toBe('item 1 42')
})

it('Should flatten nested arrays and filter out empty entries', () => {
  expect(cn(['btn', ['nested', false, ['deep']], []], ['end'])).toBe('btn nested deep end')
})

it('Should include object keys with truthy values and omit falsy ones', () => {
  expect(
    cn({
      active: true,
      disabled: false,
      count: 1,
      zero: 0,
      label: 'yes',
      empty: '',
      missing: null,
      unset: undefined,
    }),
  ).toBe('active count label')
})

it('Should combine mixed strings, arrays, objects, and numbers in order', () => {
  expect(cn('base', ['arr', { inner: true, skipped: false }], { outer: true }, 2, null)).toBe(
    'base arr inner outer 2',
  )
})
