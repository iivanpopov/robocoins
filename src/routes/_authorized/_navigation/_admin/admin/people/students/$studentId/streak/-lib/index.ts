export type StreakErrorKey =
  | 'admin.streak.error.action'
  | 'admin.streak.error.forbidden'
  | 'admin.streak.error.load'
  | 'admin.streak.error.not-found'
  | 'error.session'
  | 'admin.streak.error.validation'

export type StreakActionResult = 'started' | 'ended' | 'updated'
export * from './get-streak-error-key'
export * from './is-missing-streak-response'
export * from './parse-streak-days'
