export const TeacherAccessAction = {
  Block: 'Block',
  Unblock: 'Unblock',
  ResetCode: 'ResetCode',
  RevokeSessions: 'RevokeSessions',
} as const

export type TeacherAccessAction = (typeof TeacherAccessAction)[keyof typeof TeacherAccessAction]
