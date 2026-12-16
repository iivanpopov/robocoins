import { afterEach, beforeEach, expect, it } from 'vite-plus/test'

import { REASONS_STORAGE_KEY } from '../-constants'

import {
  addGlobalReason,
  addGroupReason,
  deleteGlobalReason,
  deleteGroupReason,
  getGroupReasonsView,
  getReasonsSnapshot,
  hideGlobalReasonInGroup,
  resetGroupGlobalOverride,
  resetReasonsCache,
  setGroupGlobalOverride,
  unhideGlobalReasonInGroup,
  updateGlobalReason,
  updateGroupReason,
} from './reasons-store'

beforeEach(() => {
  localStorage.clear()
  resetReasonsCache()
})

afterEach(() => {
  localStorage.clear()
  resetReasonsCache()
})

it('Should return empty store fallback when storage contains invalid JSON or out-of-range schema data', () => {
  const invalidPayloads = [
    '{broken',
    JSON.stringify({ version: 1, global: [{ id: '1', title: 'Bad', amount: 5 }], groups: {} }),
    JSON.stringify({ version: 99, global: [], groups: {} }),
  ]

  invalidPayloads.forEach((raw) => {
    localStorage.setItem(REASONS_STORAGE_KEY, raw)
    resetReasonsCache()
    expect(getReasonsSnapshot()).toStrictEqual({ version: 1, global: [], groups: {} })
  })
})

it('Should add, trim, update, and reject invalid global reasons', () => {
  expect(addGlobalReason({ title: '  Швидкий старт  ', amount: 0.5 })).toBe(true)
  expect(addGlobalReason({ title: 'Бонус', amount: 1 })).toBe(true)
  expect(addGlobalReason({ title: '   ', amount: 1 })).toBe(false)
  expect(addGlobalReason({ title: 'Забагато', amount: 3 })).toBe(false)

  const initialGlobal = getReasonsSnapshot().global
  expect(initialGlobal).toHaveLength(2)
  expect(initialGlobal[0]?.title).toBe('Швидкий старт')

  expect(
    updateGlobalReason(initialGlobal[0]!.id, { title: '  Швидкий старт+ ', amount: 1.5 }),
  ).toBe(true)

  expect(getReasonsSnapshot().global).toStrictEqual([
    { id: initialGlobal[0]!.id, title: 'Швидкий старт+', amount: 1.5 },
    { id: initialGlobal[1]!.id, title: 'Бонус', amount: 1 },
  ])
})

it('Should add, update, and delete per-group local reasons and prune empty groups', () => {
  expect(addGroupReason(10, { title: '  Приз групи  ', amount: 1.5 })).toBe(true)

  const created = getReasonsSnapshot().groups['10']?.reasons[0]
  expect(created).toBeDefined()
  expect(created?.title).toBe('Приз групи')

  expect(updateGroupReason(10, created!.id, { title: 'Оновлений приз', amount: 2 })).toBe(true)
  expect(getReasonsSnapshot().groups['10']?.reasons).toStrictEqual([
    { id: created!.id, title: 'Оновлений приз', amount: 2 },
  ])

  expect(deleteGroupReason(10, created!.id)).toBe(true)
  expect(getReasonsSnapshot().groups).toStrictEqual({})
})

it('Should separate local, overridden, global, and hidden reasons in getGroupReasonsView and restore them on reset and unhide', () => {
  addGlobalReason({ title: 'Бонус за акуратність', amount: 0.5 })
  addGlobalReason({ title: 'Допомога другу', amount: 1 })
  addGroupReason(10, { title: 'Окремий приз групи', amount: 1.5 })

  const snapshot = getReasonsSnapshot()
  const firstGlobal = snapshot.global[0]!
  const secondGlobal = snapshot.global[1]!
  const localReason = snapshot.groups['10']!.reasons[0]!

  setGroupGlobalOverride(10, firstGlobal.id, 1.5)
  hideGlobalReasonInGroup(10, secondGlobal.id)

  expect(getGroupReasonsView(getReasonsSnapshot(), 10)).toStrictEqual({
    groupReasons: [
      { id: localReason.id, title: 'Окремий приз групи', amount: 1.5, source: 'local' },
      {
        id: firstGlobal.id,
        title: 'Бонус за акуратність',
        amount: 1.5,
        source: 'override',
        baseAmount: 0.5,
      },
    ],
    globalReasons: [],
    hiddenGlobalReasons: [secondGlobal],
    effectiveReasons: [
      { id: localReason.id, title: 'Окремий приз групи', amount: 1.5, source: 'local' },
      {
        id: firstGlobal.id,
        title: 'Бонус за акуратність',
        amount: 1.5,
        source: 'override',
        baseAmount: 0.5,
      },
    ],
  })

  resetGroupGlobalOverride(10, firstGlobal.id)
  unhideGlobalReasonInGroup(10, secondGlobal.id)

  expect(getGroupReasonsView(getReasonsSnapshot(), 10)).toStrictEqual({
    groupReasons: [
      { id: localReason.id, title: 'Окремий приз групи', amount: 1.5, source: 'local' },
    ],
    globalReasons: [firstGlobal, secondGlobal],
    hiddenGlobalReasons: [],
    effectiveReasons: [
      { id: localReason.id, title: 'Окремий приз групи', amount: 1.5, source: 'local' },
      { id: firstGlobal.id, title: 'Бонус за акуратність', amount: 0.5, source: 'local' },
      { id: secondGlobal.id, title: 'Допомога другу', amount: 1, source: 'local' },
    ],
  })
})

it('Should clear override when hiding a global reason, clear hidden state when overriding, and ignore unknown IDs', () => {
  addGlobalReason({ title: 'Швидкий старт', amount: 0.5 })
  const globalId = getReasonsSnapshot().global[0]!.id

  setGroupGlobalOverride(5, 'missing-id', 1)
  hideGlobalReasonInGroup(5, 'missing-id')
  expect(getReasonsSnapshot().groups).toStrictEqual({})

  setGroupGlobalOverride(5, globalId, 1.5)
  hideGlobalReasonInGroup(5, globalId)
  hideGlobalReasonInGroup(5, globalId)
  expect(getReasonsSnapshot().groups['5']).toStrictEqual({
    overrides: {},
    hiddenIds: [globalId],
    reasons: [],
  })

  setGroupGlobalOverride(5, globalId, 2)
  expect(getReasonsSnapshot().groups['5']).toStrictEqual({
    overrides: { [globalId]: 2 },
    hiddenIds: [],
    reasons: [],
  })
})

it('Should clean up overrides and hiddenIds across all groups and preserve groups with local reasons when deleting a global reason', () => {
  addGlobalReason({ title: 'Швидкий старт', amount: 0.5 })
  addGroupReason(1, { title: 'Локальний приз', amount: 1 })

  const snapshot = getReasonsSnapshot()
  const globalId = snapshot.global[0]!.id
  const localReason = snapshot.groups['1']!.reasons[0]!

  setGroupGlobalOverride(1, globalId, 1.5)
  hideGlobalReasonInGroup(2, globalId)

  deleteGlobalReason(globalId)

  expect(getReasonsSnapshot()).toStrictEqual({
    version: 1,
    global: [],
    groups: {
      '1': {
        overrides: {},
        hiddenIds: [],
        reasons: [localReason],
      },
    },
  })
})
