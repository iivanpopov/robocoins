import * as v from 'valibot'

const ExpiringStorageEnvelopeSchema = v.pipe(
  v.string(),
  v.parseJson(),
  v.object({
    value: v.unknown(),
    expiresAt: v.pipe(v.number(), v.finite()),
  }),
)

export const readExpiringStorage = <Schema extends v.GenericSchema>(
  key: string,
  schema: Schema,
): v.InferOutput<Schema> | null => {
  let raw: string | null
  try {
    raw = localStorage.getItem(key)
  } catch {
    return null
  }
  if (!raw) return null

  const envelope = v.safeParse(ExpiringStorageEnvelopeSchema, raw)
  if (!envelope.success) return null

  if (envelope.output.expiresAt <= Date.now()) {
    removeStorageItem(key)
    return null
  }

  const parsed = v.safeParse(schema, envelope.output.value)
  return parsed.success ? parsed.output : null
}

export const writeExpiringStorage = (key: string, value: unknown, ttlInMs: number) => {
  try {
    localStorage.setItem(key, JSON.stringify({ value, expiresAt: Date.now() + ttlInMs }))
  } catch {
    return
  }
}

export const removeStorageItem = (key: string) => {
  try {
    localStorage.removeItem(key)
  } catch {
    return
  }
}
