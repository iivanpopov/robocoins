import {
  BLOCKED_MEME_PHRASE_HASHES,
  BLOCKED_MEME_WORD_HASHES,
  BLOCKED_WORD_HASHES,
  CYRILLIC_HOMOGLYPH_MAP,
  LATIN_HOMOGLYPH_MAP,
} from '../constants/constants'
import { BlockedReason } from '../constants/enums'
import { hashWord } from './hash-word'

const MAX_PHRASE_WINDOW = 4

const collapseRepeats = (value: string) => value.replace(/(.)\1+/gu, '$1')

const mapCharacters = (value: string, map: Record<string, string>) =>
  value.replace(/./gu, (char) => map[char] ?? char)

const matchTokenInSet = (token: string, hashSet: Set<string>) => {
  if (!token) {
    return false
  }

  const baseToken = collapseRepeats(token)

  if (hashSet.has(hashWord(baseToken))) {
    return true
  }

  if (
    baseToken.includes('ё') &&
    hashSet.has(hashWord(collapseRepeats(baseToken.replaceAll('ё', 'е'))))
  ) {
    return true
  }

  const hasCyrillic = /[а-яёіїєґ]/u.test(token)
  const hasLatin = /[a-z]/u.test(token)
  const hasDigitOrSymbol = /[0-9@$!]/u.test(token)

  if (hasCyrillic || hasDigitOrSymbol) {
    const cyrillicToken = collapseRepeats(
      mapCharacters(token, CYRILLIC_HOMOGLYPH_MAP).replaceAll('ё', 'е'),
    )

    if (hashSet.has(hashWord(cyrillicToken))) {
      return true
    }
  }

  if (hasLatin || hasDigitOrSymbol) {
    const latinToken = collapseRepeats(
      mapCharacters(token, LATIN_HOMOGLYPH_MAP).replaceAll('ё', 'e'),
    )

    if (hashSet.has(hashWord(latinToken))) {
      return true
    }
  }

  return false
}

const collectPhraseCandidates = (tokens: string[]) => {
  const candidates: string[] = []
  const maxWindow = Math.min(MAX_PHRASE_WINDOW, tokens.length)

  for (let windowSize = 2; windowSize <= maxWindow; windowSize += 1) {
    for (let index = 0; index <= tokens.length - windowSize; index += 1) {
      candidates.push(tokens.slice(index, index + windowSize).join(''))
    }
  }

  if (tokens.length > MAX_PHRASE_WINDOW) {
    candidates.push(tokens.join(''))
  }

  return candidates
}

export const getBlockedReason = (value: string): BlockedReason | null => {
  const normalized = value.trim().toLowerCase()

  if (!normalized) {
    return null
  }

  const tokens = normalized.split(/[^a-zа-яёіїєґ0-9@$!]+/u).filter(Boolean)

  if (!tokens.length) {
    return null
  }

  const candidates = tokens.length > 1 ? collectPhraseCandidates(tokens) : []

  if (tokens.some((token) => matchTokenInSet(token, BLOCKED_WORD_HASHES))) {
    return BlockedReason.Profanity
  }

  if (candidates.some((candidate) => matchTokenInSet(candidate, BLOCKED_WORD_HASHES))) {
    return BlockedReason.Profanity
  }

  if (tokens.some((token) => matchTokenInSet(token, BLOCKED_MEME_WORD_HASHES))) {
    return BlockedReason.Meme
  }

  if (
    candidates.some(
      (candidate) =>
        matchTokenInSet(candidate, BLOCKED_MEME_WORD_HASHES) ||
        matchTokenInSet(candidate, BLOCKED_MEME_PHRASE_HASHES),
    )
  ) {
    return BlockedReason.Meme
  }

  return null
}

export const hasProfanity = (value: string) => getBlockedReason(value) !== null
