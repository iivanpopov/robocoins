export const BlockedReason = {
  Profanity: 'Profanity',
  Meme: 'Meme',
} as const
export type BlockedReason = (typeof BlockedReason)[keyof typeof BlockedReason]
