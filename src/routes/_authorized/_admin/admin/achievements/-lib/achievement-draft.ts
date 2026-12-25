import * as v from "valibot"

import type { AchievementCreateRequest } from "#/api/types"
import { AchievementType } from "#/api/types"
import { getAchievementArtworkIcon } from "#/routes/_authorized/-components/achievements"

import {
  AchievementDescriptionSchema,
  AchievementNameSchema,
  AchievementRequiredCoinsSchema,
} from "../-schemas"

export interface AchievementDraft {
  name: string
  description: string
  requiredCoins: string
}

export type AchievementDraftField = "name" | "description" | "requiredCoins"

export type AchievementDraftError =
  | "admin.achievements.validation.name"
  | "admin.achievements.validation.description"
  | "admin.achievements.validation.required"

export type AchievementDraftErrors = Partial<Record<AchievementDraftField, AchievementDraftError>>

export const createEmptyAchievementDraft = (): AchievementDraft => ({
  name: "",
  description: "",
  requiredCoins: "",
})

export const getAchievementDraftErrors = (draft: AchievementDraft): AchievementDraftErrors => {
  const errors: AchievementDraftErrors = {}

  const nameResult = v.safeParse(AchievementNameSchema, draft.name)
  if (!nameResult.success) errors.name = "admin.achievements.validation.name"

  const descriptionResult = v.safeParse(AchievementDescriptionSchema, draft.description)
  if (!descriptionResult.success) errors.description = "admin.achievements.validation.description"

  const requiredCoinsResult = v.safeParse(AchievementRequiredCoinsSchema, draft.requiredCoins)
  if (!requiredCoinsResult.success) errors.requiredCoins = "admin.achievements.validation.required"

  return errors
}

export const getAchievementDraftCoins = (draft: AchievementDraft) => {
  const result = v.safeParse(AchievementRequiredCoinsSchema, draft.requiredCoins)
  if (!result.success) return null

  return Number(result.output)
}

export const toCreateAchievementRequest = (draft: AchievementDraft): AchievementCreateRequest => {
  const requiredCoins = Number(draft.requiredCoins.trim())

  return {
    name: draft.name.trim(),
    description: draft.description.trim(),
    icon: getAchievementArtworkIcon(requiredCoins),
    type: AchievementType.Badge,
    required_coins: requiredCoins,
  }
}
