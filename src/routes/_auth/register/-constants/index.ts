export const REGISTER_DRAFT_TTL_IN_MS = 60 * 60 * 24 * 30 * 1000
export const TOTAL_REGISTER_STEPS = 5

export const RegisterStep = {
  Name: 'Name',
  Category: 'Category',
  Course: 'Course',
  Avatar: 'Avatar',
  View: 'View',
  Success: 'Success',
} as const
export type RegisterStep = (typeof RegisterStep)[keyof typeof RegisterStep]
