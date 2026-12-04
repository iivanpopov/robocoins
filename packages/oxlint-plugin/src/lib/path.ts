export const normalizePath = (filePath: string): string => filePath.replaceAll('\\', '/')

export const getSrcRelativePath = (filename: string, cwd?: string): string | null => {
  const normalized = normalizePath(filename)
  if (cwd) {
    const normalizedCwd = normalizePath(cwd).replace(/\/$/, '')
    const prefix = `${normalizedCwd}/src/`
    if (normalized.startsWith(prefix)) {
      return normalized.slice(prefix.length)
    }
  }
  const marker = '/src/'
  const markerIndex = normalized.lastIndexOf(marker)
  if (markerIndex !== -1) {
    return normalized.slice(markerIndex + marker.length)
  }
  if (normalized.startsWith('src/')) {
    return normalized.slice(4)
  }
  return null
}

export const isUiPrimitiveFile = (filename: string, cwd?: string): boolean => {
  const rel = getSrcRelativePath(filename, cwd)
  if (!rel) {
    return false
  }
  return rel.startsWith('components/ui/')
}

export const isKebabCase = (value: string): boolean => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
