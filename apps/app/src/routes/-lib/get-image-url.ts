import type { Avatar } from "../-constants"
import { DEFAULT_AVATAR_EMOTIONS } from "../-constants"

const IMAGE_DIRECTORIES = {
  avatar: "avatar",
  product: "products",
} as const

export const getAvatarUrl = (avatar: Avatar) =>
  getImageUrl("avatar", `${avatar}/${DEFAULT_AVATAR_EMOTIONS[avatar]}`)

export const getProductUrl = (product: string) => getImageUrl("product", product)

const getImageUrl = (directory: keyof typeof IMAGE_DIRECTORIES, name: string) =>
  `/images/${IMAGE_DIRECTORIES[directory]}/${name}.webp`
