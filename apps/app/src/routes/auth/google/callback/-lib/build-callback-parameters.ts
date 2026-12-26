export const buildCallbackParameters = (search: Record<string, string | undefined>) => {
  const parameters = new URLSearchParams()
  for (const [name, value] of Object.entries(search)) {
    if (value !== undefined) parameters.set(name, value)
  }
  return parameters
}
