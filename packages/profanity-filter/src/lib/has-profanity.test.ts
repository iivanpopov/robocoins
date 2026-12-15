import { afterEach, expect, it } from 'vite-plus/test'

import {
  BLOCKED_MEME_PHRASE_HASHES,
  BLOCKED_MEME_WORD_HASHES,
  BLOCKED_WORD_HASHES,
  BlockedReason,
} from '../constants'

import { getBlockedReason, hasProfanity } from './has-profanity'
import { hashWord } from './hash-word'

const addedProfanityHashes: string[] = []
const addedMemeWordHashes: string[] = []
const addedMemePhraseHashes: string[] = []

const registerHash = (set: Set<string>, tracker: string[], normalizedWord: string) => {
  const hash = hashWord(normalizedWord)
  if (!set.has(hash)) {
    set.add(hash)
    tracker.push(hash)
  }
}

afterEach(() => {
  for (const hash of addedProfanityHashes.splice(0)) BLOCKED_WORD_HASHES.delete(hash)
  for (const hash of addedMemeWordHashes.splice(0)) BLOCKED_MEME_WORD_HASHES.delete(hash)
  for (const hash of addedMemePhraseHashes.splice(0)) BLOCKED_MEME_PHRASE_HASHES.delete(hash)
})

it('hashes words deterministically and distinguishes different inputs', () => {
  expect(hashWord('robocoins')).toBe(hashWord('robocoins'))
  expect(hashWord('robocoins')).not.toBe(hashWord('robocoin'))
  expect(hashWord('')).toMatch(/^[0-9a-z]+$/)
})

it('ships non-empty hash catalogs for profanity, meme words, and meme phrases', () => {
  expect(BLOCKED_WORD_HASHES.size).toBeGreaterThan(100)
  expect(BLOCKED_MEME_WORD_HASHES.size).toBeGreaterThan(100)
  expect(BLOCKED_MEME_PHRASE_HASHES.size).toBeGreaterThan(50)
})

it('allows empty, whitespace-only, punctuation-only, and clean student nicknames', () => {
  const cleanInputs = [
    '',
    '   ',
    '---...!!!',
    'Олександр',
    'Марія Коваленко',
    'RoboKnight_2026',
    'ассамблея',
    'классика',
    'команда',
    'робототехника',
    'assistant',
    'assignment',
    'javascript developer',
  ]

  for (const input of cleanInputs) {
    expect(getBlockedReason(input)).toBeNull()
    expect(hasProfanity(input)).toBe(false)
  }
})

it('matches profanity tokens case-insensitively and collapses repeated characters', () => {
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'badtoken')

  expect(getBlockedReason('BadToken')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('baaaadtooooken')).toBe(BlockedReason.Profanity)
  expect(hasProfanity('hello badtoken world')).toBe(true)
})

it('respects word boundaries so benign words containing a blocked substring do not false-positive', () => {
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'flux')

  expect(getBlockedReason('flux')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('superfluxion')).toBeNull()
  expect(getBlockedReason('refluxed')).toBeNull()
})

it('normalizes Cyrillic ё to е', () => {
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'елкатест')

  expect(getBlockedReason('ЁлкаТест')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('ёёёлкатеест')).toBe(BlockedReason.Profanity)
})

it('detects Cyrillic words disguised with Latin homoglyphs and digits', () => {
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'коток')

  expect(getBlockedReason('k0t0k')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('кoт0к')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('k@t0k')).toBeNull()
})

it('detects Latin words disguised with Cyrillic homoglyphs and leetspeak symbols', () => {
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'saber')

  expect(getBlockedReason('$@b3r')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('54b3r')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('sаbеr')).toBe(BlockedReason.Profanity)
})

it('detects split multi-word obfuscation across phrase windows and full concatenation', () => {
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'splitbad')
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'abcde')

  expect(getBlockedReason('sp lit bad')).toBe(BlockedReason.Profanity)
  expect(getBlockedReason('a b c d e')).toBe(BlockedReason.Profanity)
})

it('classifies meme words and meme phrases separately from profanity', () => {
  registerHash(BLOCKED_MEME_WORD_HASHES, addedMemeWordHashes, 'memetoken')
  registerHash(BLOCKED_MEME_PHRASE_HASHES, addedMemePhraseHashes, 'funphrase')

  expect(getBlockedReason('memetoken')).toBe(BlockedReason.Meme)
  expect(getBlockedReason('fun phrase')).toBe(BlockedReason.Meme)
  expect(hasProfanity('fun phrase')).toBe(true)
})

it('prioritizes Profanity over Meme when both appear in the same input', () => {
  registerHash(BLOCKED_WORD_HASHES, addedProfanityHashes, 'badtoken')
  registerHash(BLOCKED_MEME_WORD_HASHES, addedMemeWordHashes, 'memetoken')

  expect(getBlockedReason('memetoken badtoken')).toBe(BlockedReason.Profanity)
})
