export const COMMIT_PREFIX = '🦩 '

const SYSTEM_COMMIT_RE = /^(?:Merge|Revert|fixup!|squash!|amend!)\s+\S/
const SUBJECT_RE = /^[ \t]*([^\s#][^\r\n]*)/m
const EXISTING_PREFIX_RE = /^(?:🦩[ \t]*)+/u
const CONVENTIONAL_COMMIT_RE =
  /^🦩 (?:feat|fix|chore|refactor|test|docs|style|perf|build|ci)(?:\([a-z0-9-]+\))?!?: \S/u

export const getCommitSubject = (message: string): string =>
  SUBJECT_RE.exec(message)?.[1]?.trimEnd() ?? ''

export const formatCommitMessage = (message: string): string => {
  return message.replace(SUBJECT_RE, (line, subject: string) => {
    if (SYSTEM_COMMIT_RE.test(subject)) return line
    const cleaned = subject.replace(EXISTING_PREFIX_RE, '')
    return SYSTEM_COMMIT_RE.test(cleaned) ? cleaned : `${COMMIT_PREFIX}${cleaned}`
  })
}

export const validateCommitMessage = (message: string): { isValid: boolean; reason?: string } => {
  const subject = getCommitSubject(message)
  if (SYSTEM_COMMIT_RE.test(subject)) {
    return { isValid: true }
  }

  if (!CONVENTIONAL_COMMIT_RE.test(subject)) {
    return {
      isValid: false,
      reason:
        'Commit subject must match "🦩 <type>(<scope>)?: <description>" (types: feat, fix, chore, refactor, test, docs, style, perf, build, ci).',
    }
  }

  return { isValid: true }
}
