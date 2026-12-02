export const RegisterStep = {
  Name: 'Name',
  Category: 'Category',
  Course: 'Course',
  Avatar: 'Avatar',
  View: 'View',
  Success: 'Success',
} as const
export type RegisterStep = (typeof RegisterStep)[keyof typeof RegisterStep]
