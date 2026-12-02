import * as v from 'valibot'

export const DeleteGroupConfirmationSchema = (groupName: string | undefined) =>
  v.pipe(
    v.string('invalid'),
    v.trim(),
    v.minLength(1, 'invalid'),
    v.check(() => groupName !== undefined, 'unavailable'),
    v.check((value) => value === groupName, 'mismatch'),
  )
