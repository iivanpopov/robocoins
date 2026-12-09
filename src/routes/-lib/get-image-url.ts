import type { Avatar } from '../-constants/constants'

const IMAGE_DIRECTORIES = {
  avatar: 'avatar',
  product: 'products',
} as const

export const getAvatarUrl = (avatar: Avatar) => {
  return getImageUrl('avatar', avatar)
}

export const getProductUrl = (product: string) => {
  return getImageUrl('product', product)
}

const getImageUrl = (directory: keyof typeof IMAGE_DIRECTORIES, name: string) => {
  return `/images/${IMAGE_DIRECTORIES[directory]}/${name}.webp`
}
