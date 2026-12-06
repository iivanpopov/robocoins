export interface AchievementDraft {
  name: string
  description: string
  requiredCoins: string
}

export type AchievementDraftField = 'name' | 'description' | 'requiredCoins'

export type AchievementDraftError =
  | 'admin.achievements.validation.name'
  | 'admin.achievements.validation.description'
  | 'admin.achievements.validation.required'

export type AchievementDraftErrors = Partial<Record<AchievementDraftField, AchievementDraftError>>

export {
  createEmptyAchievementDraft,
  getAchievementDraftCoins,
  getAchievementDraftErrors,
  toCreateAchievementRequest,
} from './achievement-draft'
export { getAchievementError } from './get-achievement-request-error'
export { parseAchievementIdParams } from './parse-achievement-id-params'
