import { AVATARS } from "#/routes/-constants"

export const getRandomAvatar = (random: number) =>
  AVATARS[Math.floor(random * AVATARS.length)] ?? AVATARS[0]
