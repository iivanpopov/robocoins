import type { InvalidateOptions, QueryClient, QueryKey } from '@tanstack/react-query'

export type MaybeQueryKey = QueryKey | false | null | undefined

export const invalidateQueries = (
  queryClient: QueryClient,
  queryKeys: readonly MaybeQueryKey[],
  options?: InvalidateOptions,
) => {
  return Promise.all(
    queryKeys
      .filter((queryKey): queryKey is QueryKey => !!queryKey)
      .map((queryKey) => queryClient.invalidateQueries({ queryKey }, options)),
  )
}
