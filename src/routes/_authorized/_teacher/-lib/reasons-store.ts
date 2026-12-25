import { createStorageStore } from "#/lib/create-storage-store"
import { generateId } from "#/lib/generate-id"

import type { GroupReasons, ReasonItem, ReasonsStore } from "../-schemas"
import { REASONS_STORAGE_KEY, REASONS_STORAGE_VERSION } from "../-constants"
import { ReasonsStoreSchema } from "../-schemas"

export interface GroupReasonViewItem {
  id: string
  title: string
  amount: number
  source: "local" | "override"
  baseAmount?: number
}

export interface GroupReasonsView {
  groupReasons: GroupReasonViewItem[]
  globalReasons: ReasonItem[]
  hiddenGlobalReasons: ReasonItem[]
  effectiveReasons: GroupReasonViewItem[]
}

const EMPTY_GROUP: GroupReasons = {
  overrides: {},
  hiddenIds: [],
  reasons: [],
}

const EMPTY_STORE: ReasonsStore = {
  version: REASONS_STORAGE_VERSION,
  global: [],
  groups: {},
}

const reasonsStore = createStorageStore({
  key: REASONS_STORAGE_KEY,
  schema: ReasonsStoreSchema,
  fallback: EMPTY_STORE,
})

const omitKey = <T>(record: Record<string, T>, key: string): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([entryKey]) => entryKey !== key))

const isGroupEmpty = (group: GroupReasons) =>
  !group.reasons.length && !group.hiddenIds.length && !Object.keys(group.overrides).length

const updateGroup = (
  groupId: number | string,
  updater: (group: GroupReasons, store: ReasonsStore) => GroupReasons,
) => {
  const key = String(groupId)
  return reasonsStore.set((store) => {
    const currentGroup = store.groups[key] ?? EMPTY_GROUP
    const nextGroup = updater(currentGroup, store)
    const nextGroups = isGroupEmpty(nextGroup)
      ? omitKey(store.groups, key)
      : { ...store.groups, [key]: nextGroup }

    return { ...store, groups: nextGroups }
  })
}

export const getReasonsSnapshot = reasonsStore.get
export const subscribeReasons = reasonsStore.subscribe
export const resetReasonsCache = reasonsStore.resetCache

export const addGlobalReason = (input: { title: string; amount: number }) =>
  reasonsStore.set((store) => ({
    ...store,
    global: [
      ...store.global,
      {
        id: generateId(),
        title: input.title.trim(),
        amount: input.amount,
      },
    ],
  }))

export const updateGlobalReason = (id: string, input: { title: string; amount: number }) =>
  reasonsStore.set((store) => ({
    ...store,
    global: store.global.map((reason) =>
      reason.id === id ? { ...reason, title: input.title.trim(), amount: input.amount } : reason,
    ),
  }))

export const deleteGlobalReason = (id: string) =>
  reasonsStore.set((store) => {
    const nextGroups: Record<string, GroupReasons> = {}

    for (const [groupKey, group] of Object.entries(store.groups)) {
      const nextOverrides = omitKey(group.overrides, id)
      const nextGroup: GroupReasons = {
        overrides: nextOverrides,
        hiddenIds: group.hiddenIds.filter((hiddenId) => hiddenId !== id),
        reasons: group.reasons,
      }
      if (!isGroupEmpty(nextGroup)) {
        nextGroups[groupKey] = nextGroup
      }
    }

    return {
      ...store,
      global: store.global.filter((reason) => reason.id !== id),
      groups: nextGroups,
    }
  })

export const addGroupReason = (
  groupId: number | string,
  input: { title: string; amount: number },
) =>
  updateGroup(groupId, (group) => ({
    ...group,
    reasons: [
      ...group.reasons,
      {
        id: generateId(),
        title: input.title.trim(),
        amount: input.amount,
      },
    ],
  }))

export const updateGroupReason = (
  groupId: number | string,
  id: string,
  input: { title: string; amount: number },
) =>
  updateGroup(groupId, (group) => ({
    ...group,
    reasons: group.reasons.map((reason) =>
      reason.id === id ? { ...reason, title: input.title.trim(), amount: input.amount } : reason,
    ),
  }))

export const deleteGroupReason = (groupId: number | string, id: string) =>
  updateGroup(groupId, (group) => ({
    ...group,
    reasons: group.reasons.filter((reason) => reason.id !== id),
  }))

export const setGroupGlobalOverride = (
  groupId: number | string,
  globalId: string,
  amount: number,
) =>
  updateGroup(groupId, (group, store) => {
    const exists = store.global.some((reason) => reason.id === globalId)
    if (!exists) return group

    return {
      ...group,
      hiddenIds: group.hiddenIds.filter((hiddenId) => hiddenId !== globalId),
      overrides: {
        ...group.overrides,
        [globalId]: amount,
      },
    }
  })

export const resetGroupGlobalOverride = (groupId: number | string, globalId: string) =>
  updateGroup(groupId, (group) => ({
    ...group,
    overrides: omitKey(group.overrides, globalId),
  }))

export const hideGlobalReasonInGroup = (groupId: number | string, globalId: string) =>
  updateGroup(groupId, (group, store) => {
    const exists = store.global.some((reason) => reason.id === globalId)
    if (!exists || group.hiddenIds.includes(globalId)) return group

    return {
      ...group,
      overrides: omitKey(group.overrides, globalId),
      hiddenIds: [...group.hiddenIds, globalId],
    }
  })

export const unhideGlobalReasonInGroup = (groupId: number | string, globalId: string) =>
  updateGroup(groupId, (group) => ({
    ...group,
    hiddenIds: group.hiddenIds.filter((hiddenId) => hiddenId !== globalId),
  }))

export const getGroupReasonsView = (
  store: ReasonsStore,
  groupId: number | string,
): GroupReasonsView => {
  const group = store.groups[String(groupId)] ?? EMPTY_GROUP
  const hiddenSet = new Set(group.hiddenIds)

  const overriddenGlobalReasons: GroupReasonViewItem[] = []
  const globalReasons: ReasonItem[] = []
  const hiddenGlobalReasons: ReasonItem[] = []

  for (const globalReason of store.global) {
    if (hiddenSet.has(globalReason.id)) {
      hiddenGlobalReasons.push(globalReason)
      continue
    }

    const overrideAmount = group.overrides[globalReason.id]
    if (overrideAmount !== undefined) {
      overriddenGlobalReasons.push({
        id: globalReason.id,
        title: globalReason.title,
        amount: overrideAmount,
        source: "override",
        baseAmount: globalReason.amount,
      })
      continue
    }

    globalReasons.push(globalReason)
  }

  const localReasons: GroupReasonViewItem[] = group.reasons.map((reason) => ({
    id: reason.id,
    title: reason.title,
    amount: reason.amount,
    source: "local",
  }))

  const groupReasons = [...localReasons, ...overriddenGlobalReasons]

  return {
    groupReasons,
    globalReasons,
    hiddenGlobalReasons,
    effectiveReasons: [
      ...groupReasons,
      ...globalReasons.map((reason) => ({
        id: reason.id,
        title: reason.title,
        amount: reason.amount,
        source: "local" as const,
      })),
    ],
  }
}
