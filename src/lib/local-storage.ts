import * as v from 'valibot'

const ExpiringStorageEnvelopeSchema = v.pipe(
  v.string(),
  v.parseJson(),
  v.object({
    value: v.unknown(),
    expiresAt: v.pipe(v.number(), v.finite()),
  }),
)

type ExpiringStorageResult<Schema extends v.GenericSchema | undefined> =
  Schema extends v.GenericSchema ? v.InferOutput<Schema> | null : unknown

export const readExpiringStorage = <Schema extends v.GenericSchema | undefined = undefined>(
  key: string,
  schema?: Schema,
): ExpiringStorageResult<Schema> => {
  let raw: string | null
  try {
    raw = localStorage.getItem(key)
  } catch {
    return null as ExpiringStorageResult<Schema>
  }
  if (!raw) return null as ExpiringStorageResult<Schema>

  const envelope = v.safeParse(ExpiringStorageEnvelopeSchema, raw)
  if (!envelope.success) return null as ExpiringStorageResult<Schema>

  if (envelope.output.expiresAt <= Date.now()) {
    removeStorageItem(key)
    return null as ExpiringStorageResult<Schema>
  }

  if (!schema) {
    return envelope.output.value as ExpiringStorageResult<Schema>
  }

  const parsed = v.safeParse(schema, envelope.output.value)
  return (parsed.success ? parsed.output : null) as ExpiringStorageResult<Schema>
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
