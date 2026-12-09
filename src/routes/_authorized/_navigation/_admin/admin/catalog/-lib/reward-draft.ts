import * as v from 'valibot'

import type {
  CourseCategoryKey,
  CreateRewardRequest,
  RewardResponse,
  RewardTypeKey,
} from '#/api/types'

import {
  RewardCourseCategoryFieldSchema,
  RewardNameSchema,
  RewardPriceSchema,
  RewardTypeSchema,
} from '../-schemas/schemas'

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

export const createEmptyRewardDraft = (): RewardDraft => {
  return {
    name: '',
    price: '',
    description: '',
    type: 'reward',
    courseCategory: null,
  }
}

export const getRewardDraftFromReward = (reward: RewardResponse): RewardDraft => {
  return {
    name: reward.name,
    price: String(reward.price),
    description: reward.description ?? '',
    type: reward.type,
    courseCategory: reward.course_category === 'no category' ? null : reward.course_category,
  }
}

export const getRewardDraftErrors = (draft: RewardDraft): RewardDraftErrors => {
  const errors: RewardDraftErrors = {}

  const nameResult = v.safeParse(RewardNameSchema, draft.name)
  if (!nameResult.success) errors.name = 'admin.catalog.validation.name'

  const priceResult = v.safeParse(RewardPriceSchema, draft.price)
  if (!priceResult.success) errors.price = 'admin.catalog.validation.price'

  const typeResult = v.safeParse(RewardTypeSchema, draft.type)
  if (!typeResult.success) errors.type = 'admin.catalog.validation.type'

  const categoryResult = v.safeParse(RewardCourseCategoryFieldSchema, draft.courseCategory)
  if (!categoryResult.success) errors.courseCategory = 'admin.catalog.validation.category'

  return errors
}

export const haveRewardDraftsChanged = (first: RewardDraft, second: RewardDraft) => {
  return (
    first.name.trim() !== second.name.trim() ||
    first.price.trim() !== second.price.trim() ||
    first.description.trim() !== second.description.trim() ||
    first.type !== second.type ||
    first.courseCategory !== second.courseCategory
  )
}

export const toCreateRewardRequest = (draft: RewardDraft): CreateRewardRequest => {
  const description = draft.description.trim()

  return {
    name: draft.name.trim(),
    price: Number(draft.price.trim()),
    description: description || null,
    type: draft.type,
    course_category: draft.courseCategory,
  }
}
