import { BLOCKED_WORD_HASHES, CYRILLIC_HOMOGLYPH_MAP, LATIN_HOMOGLYPH_MAP } from '../constants'
import { hashWord } from './hash-word'

const collapseRepeats = (value: string) => value.replace(/(.)\1+/gu, '$1')

const mapCharacters = (value: string, map: Record<string, string>) =>
  value.replace(/./gu, (char) => map[char] ?? char)

const isBlockedToken = (token: string) => {
  if (!token) {
    return false
  }

  const baseToken = collapseRepeats(token)

  if (BLOCKED_WORD_HASHES.has(hashWord(baseToken))) {
    return true
  }

  const hasCyrillic = /[а-яёіїєґ]/u.test(token)
  const hasLatin = /[a-z]/u.test(token)
  const hasDigitOrSymbol = /[0-9@$!]/u.test(token)

  if (hasCyrillic || hasDigitOrSymbol) {
    const cyrillicToken = collapseRepeats(mapCharacters(token, CYRILLIC_HOMOGLYPH_MAP))

    if (BLOCKED_WORD_HASHES.has(hashWord(cyrillicToken))) {
      return true
    }
  }

  if (hasLatin || hasDigitOrSymbol) {
    const latinToken = collapseRepeats(mapCharacters(token, LATIN_HOMOGLYPH_MAP))

    if (BLOCKED_WORD_HASHES.has(hashWord(latinToken))) {
      return true
    }
  }

  return false
}

export const hasProfanity = (value: string) => {
  const normalized = value.trim().toLowerCase()

  if (!normalized) {
    return false
  }

  const tokens = normalized.split(/[^a-zа-яёіїєґ0-9@$!]+/u).filter(Boolean)

  if (!tokens.length) {
    return false
  }

  if (tokens.some((token) => isBlockedToken(token))) {
    return true
  }

  if (tokens.length > 1) {
    return isBlockedToken(tokens.join(''))
  }

  return false
}
