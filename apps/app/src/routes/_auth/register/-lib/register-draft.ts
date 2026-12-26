import * as v from "valibot"

import { readExpiringStorage, removeStorageItem, writeExpiringStorage } from "#/lib/local-storage"
import { REGISTER_DRAFT_STORAGE_KEY } from "#/routes/-constants"

import type { RegisterDraft } from "../-schemas"
import { REGISTER_DRAFT_TTL_IN_MS } from "../-constants"
import { RegisterDraftSchema } from "../-schemas"

export const registerDraft = {
  get: () =>
    readExpiringStorage(REGISTER_DRAFT_STORAGE_KEY, RegisterDraftSchema) ??
    v.parse(RegisterDraftSchema, {}),
  save: (data: RegisterDraft) =>
    writeExpiringStorage(REGISTER_DRAFT_STORAGE_KEY, data, REGISTER_DRAFT_TTL_IN_MS),
  clear: () => removeStorageItem(REGISTER_DRAFT_STORAGE_KEY),
}
