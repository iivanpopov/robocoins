import * as v from 'valibot'

import { readExpiringStorage, writeExpiringStorage } from '#/lib/local-storage'

import { REGISTER_DRAFT_STORAGE_KEY, REGISTER_DRAFT_TTL_IN_MS } from '../-constants/constants'
import { RegisterDraftSchema, type RegisterDraft } from '../-schemas/schemas'

export const registerDraft = {
  get: () =>
    readExpiringStorage(REGISTER_DRAFT_STORAGE_KEY, RegisterDraftSchema) ??
    v.parse(RegisterDraftSchema, {}),
  save: (data: RegisterDraft) =>
    writeExpiringStorage(REGISTER_DRAFT_STORAGE_KEY, data, REGISTER_DRAFT_TTL_IN_MS),
  clear: () => localStorage.removeItem(REGISTER_DRAFT_STORAGE_KEY),
}
