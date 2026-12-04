import { TranslateProvider } from '@kanjou/react'
import { captureException, init as initSentry } from '@sentry/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { DraftFunctions } from 'messageformat/functions'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import messages from 'virtual:kanjou/uk/common'

import { Toaster } from '#/components/ui/toast'
import { SENTRY_DSN } from '#/constants'
import { ErrorComponent, NotFoundComponent, PendingComponent } from '#/routes/-components'
import { AppLink } from '#/routes/-components/app-link'
import { initApi } from '#/routes/-lib/api'
import { createQueryClient, isExpectedRequestError } from '#/routes/-lib/query'

import { routeTree } from '../generated/routeTree.gen'

initApi()
initSentry({
  dsn: SENTRY_DSN,
  enabled: import.meta.env.PROD,
  environment: import.meta.env.MODE,
})

const queryClient = createQueryClient()
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  scrollRestorationBehavior: 'instant',
  getScrollRestorationKey: (location) => {
    const pathname = location.pathname.replace(/\/+$/, '') || '/'
    if (pathname === '/') return 'student-home'
    return location.state.__TSR_key ?? location.href
  },
  scrollToTopSelectors: ['[data-navigation-scroll]', '[data-auth-scroll]'],
  notFoundMode: 'root',
  defaultNotFoundComponent: NotFoundComponent,
  defaultErrorComponent: ErrorComponent,
  defaultPendingComponent: PendingComponent,
  defaultOnCatch: (error) => {
    if (isExpectedRequestError(error)) return
    captureException(error)
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const TRANSLATION_FUNCTIONS = { ...DraftFunctions }
const TRANSLATION_COMPONENTS = { br: () => <br />, a: AppLink }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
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
  </StrictMode>,
)
