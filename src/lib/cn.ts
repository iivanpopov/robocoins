type ClassArray = ClassValue[]
type ClassDictionary = Record<string, any>
type ClassValue =
  | ClassArray
  | ClassDictionary
  | string
  | number
  | bigint
  | null
  | boolean
  | undefined

const resolve = (value: ClassValue): string => {
  if (!value) return ""
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "bigint") return String(value)
  if (Array.isArray(value)) return value.map(resolve).filter(Boolean).join(" ")
  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([, enabled]) => enabled)
      .map(([name]) => name)
      .join(" ")
  }

  return ""
}

export const cn = (...inputs: ClassValue[]) => inputs.map(resolve).filter(Boolean).join(" ")
