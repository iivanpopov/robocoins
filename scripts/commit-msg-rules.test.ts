import { expect, it } from 'vite-plus/test'

import { formatCommitMessage, validateCommitMessage } from './commit-msg-rules'

it('prepends the flamingo prefix once and collapses duplicate prefixes on amend', () => {
  expect(formatCommitMessage('feat(auth): add login flag\n')).toBe(
    '🦩 feat(auth): add login flag\n',
  )
  expect(formatCommitMessage('🦩 feat(auth): add login flag\n')).toBe(
    '🦩 feat(auth): add login flag\n',
  )
  expect(formatCommitMessage('🦩 🦩 fix: deduplicate prefix\n')).toBe(
    '🦩 fix: deduplicate prefix\n',
  )
  expect(formatCommitMessage('# template\r\n\r\n🦩 🦩 fix: title\r\n\r\nBody')).toBe(
    '# template\r\n\r\n🦩 fix: title\r\n\r\nBody',
  )
})

it('does not modify system commit messages such as Merge, Revert, fixup!, and squash!', () => {
  const systemMessages = [
    "Merge branch 'dev' into main\n",
    'Revert "🦩 feat: add feature"\n',
    'fixup! 🦩 feat: add feature\n',
    'squash! 🦩 fix: repair login\n',
    'amend! 🦩 fix: repair login\n',
    'Merge pull request #61 from example/dev\n',
  ]

  for (const message of systemMessages) {
    expect(formatCommitMessage(message)).toBe(message)
    expect(validateCommitMessage(message).isValid).toBe(true)
  }
})

it('Should leave an empty editor template intact but reject an empty final message', () => {
  for (const message of ['', '# empty template\n']) {
    expect(formatCommitMessage(message)).toBe(message)
    expect(validateCommitMessage(message).isValid).toBe(false)
  }
})

it('accepts valid conventional commits with the flamingo prefix', () => {
  const validMessages = [
    '🦩 feat: add preload error recovery',
    '🦩 fix(auth): clear session cache on 401',
    '🦩 refactor(oxlint-plugin)!: split architecture and style presets',
    '🦩 chore(ci): add GitHub Actions workflow\n\nBody details here.',
  ]

  for (const message of validMessages) {
    expect(validateCommitMessage(message).isValid).toBe(true)
  }
})

it('rejects non-conventional subjects, missing prefix, invalid types, and uppercase scopes', () => {
  const invalidMessages = [
    'feat: missing flamingo prefix',
    '🦩 🦩 feat: duplicate emoji',
    '🦩 feat:no space after colon',
    '🦩 random: unsupported type',
    '🦩 feat(Auth): uppercase scope',
    '🦩 feat:',
    '🦩 update readme',
  ]

  for (const message of invalidMessages) {
    const result = validateCommitMessage(message)
    expect(result.isValid).toBe(false)
    expect(result.reason).toBeTruthy()
  }
})
