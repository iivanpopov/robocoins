import '#/assets/styles/global.css'
import 'virtual:uno.css'
import { TranslateProvider } from '@kanjou/react'
import { beforeMount } from '@playwright/experimental-ct-react/hooks'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { DraftFunctions } from 'messageformat/functions'
import messages from 'virtual:kanjou/uk/common'

import { Toaster } from '#/components/ui/toast'
import { AppLink } from '#/routes/-components/app-link'
import { initApi } from '#/routes/-lib/api'

initApi()

const TRANSLATION_FUNCTIONS = { ...DraftFunctions }
const TRANSLATION_COMPONENTS = { br: () => <br />, a: AppLink }

export interface MountHooksConfig {
  initialEntries?: string[]
  queryData?: Array<{
    queryKey: readonly unknown[]
    data: unknown
  }>
}

beforeMount<MountHooksConfig>(async ({ App, hooksConfig }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })

  if (hooksConfig?.queryData) {
    for (const entry of hooksConfig.queryData) {
      queryClient.setQueryData(entry.queryKey, entry.data)
    }
  }

  const rootRoute = createRootRoute({
    component: App,
    notFoundComponent: App,
  })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({
      initialEntries: hooksConfig?.initialEntries ?? ['/'],
    }),
    defaultPendingMinMs: 0,
  })

  await router.load()

  return (
    <TranslateProvider
      locale="uk"
      messages={messages}
      functions={TRANSLATION_FUNCTIONS}
      components={TRANSLATION_COMPONENTS}
    >
      <Toaster>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </Toaster>
    </TranslateProvider>
  )
})
