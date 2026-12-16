import fs from 'node:fs'

import { getCommitSubject, validateCommitMessage } from './commit-msg-rules.ts'

const commitMsgPath = process.argv[2]
if (!commitMsgPath) {
  console.error('Expected a commit message file.')
  process.exit(1)
}

const message = fs.readFileSync(commitMsgPath, 'utf8')
const result = validateCommitMessage(message)
if (!result.isValid) {
  console.error(`Invalid commit message: "${getCommitSubject(message)}"`)
  console.error(result.reason)
  process.exit(1)
}
