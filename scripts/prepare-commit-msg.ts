import fs from 'node:fs'

import { formatCommitMessage } from './commit-msg-rules.ts'

const commitMsgPath = process.argv[2]
if (!commitMsgPath) process.exit(0)

const currentMessage = fs.readFileSync(commitMsgPath, 'utf8')
const nextMessage = formatCommitMessage(currentMessage)

if (nextMessage !== currentMessage) {
  fs.writeFileSync(commitMsgPath, nextMessage)
}
