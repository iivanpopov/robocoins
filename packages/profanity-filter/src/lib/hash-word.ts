import { FNV_MASK_64, FNV_OFFSET_BASIS, FNV_PRIME } from '../constants/constants'

export const hashWord = (word: string) => {
  let hash = FNV_OFFSET_BASIS

  for (let i = 0; i < word.length; i += 1) {
    hash ^= BigInt(word.charCodeAt(i))
    hash = (hash * FNV_PRIME) & FNV_MASK_64
  }

  return hash.toString(36)
}
