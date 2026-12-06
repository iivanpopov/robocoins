export const isKebabCase = (value: string): boolean => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)

export const isScreamingSnakeCase = (value: string): boolean => /^[A-Z][A-Z0-9_]*$/.test(value)
