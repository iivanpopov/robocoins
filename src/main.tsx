import { TranslateProvider } from "@kanjou/react"
import { ErrorBoundary as SentryErrorBoundary, init as initSentry } from "@sentry/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { createRouter, RouterProvider } from "@tanstack/react-router"
import { DraftFunctions } from "messageformat/functions"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import messages from "virtual:kanjou/uk/common"

import { Toaster } from "#/components/ui/toast"
import { initPreloadRecovery } from "#/lib/preload-recovery"
import { AppLink } from "#/routes/-components/app-link"
import { ErrorComponent } from "#/routes/-components/error-component"
import { NotFoundComponent } from "#/routes/-components/not-found-component"
import { PendingComponent } from "#/routes/-components/pending-component"
import { initApi } from "#/routes/-lib/api"
import { clearSession, queryClient, reportRequestError } from "#/routes/-lib/query"

import { routeTree } from "../generated/routeTree.gen"

initApi(clearSession)
initPreloadRecovery()
initSentry({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  enabled: import.meta.env.PROD,
  environment: import.meta.env.MODE,
})

const router = createRouter({
  routeTree,
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  scrollRestorationBehavior: "instant",
  getScrollRestorationKey: (location) => {
    const pathname = location.pathname.replace(/\/+$/, "") || "/"
    if (pathname === "/") return "student-home"
    return location.state.__TSR_key ?? location.href
  },
  scrollToTopSelectors: ["[data-navigation-scroll]", "[data-auth-scroll]"],
  notFoundMode: "root",
  defaultNotFoundComponent: NotFoundComponent,
  defaultErrorComponent: ErrorComponent,
  defaultPendingComponent: PendingComponent,
  defaultOnCatch: (error) => {
    reportRequestError(error, "router")
  },
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

const TRANSLATION_FUNCTIONS = { ...DraftFunctions }
const TRANSLATION_COMPONENTS = { br: () => <br />, a: AppLink }

const rootElement = document.querySelector("#root")
if (!rootElement) throw new Error("Root element #root not found")

createRoot(rootElement).render(
  <StrictMode>
    <SentryErrorBoundary
      fallback={({ error }) => (
        <ErrorComponent
          error={error instanceof Error ? error : new Error(String(error))}
          reset={() => window.location.reload()}
        />
      )}
    >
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
    </SentryErrorBoundary>
  </StrictMode>,
)
