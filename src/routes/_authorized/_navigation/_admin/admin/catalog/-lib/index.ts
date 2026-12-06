import type { CourseCategoryKey, RewardTypeKey } from '#/api/types'

export interface RewardDraft {
  name: string
  price: string
  description: string
  type: RewardTypeKey
  courseCategory: CourseCategoryKey | null
}

export type RewardDraftField = 'name' | 'price' | 'type' | 'courseCategory'

export type RewardDraftError =
  | 'admin.catalog.validation.name'
  | 'admin.catalog.validation.price'
  | 'admin.catalog.validation.type'
  | 'admin.catalog.validation.category'

export type RewardDraftErrors = Partial<Record<RewardDraftField, RewardDraftError>>

export type RewardImageError =
  | 'admin.catalog.image.error.link'
  | 'admin.catalog.image.error.file-type'
  | 'admin.catalog.image.error.file-size'

export type RewardImageMode = 'link' | 'file'

export interface RewardImageSelection {
  kind: RewardImageMode
  url: string
  fileName?: string
}

export type RewardActionNotice = 'hide' | 'show' | 'delete'
export * from './get-reward-request-error'
export * from './reward-draft'
