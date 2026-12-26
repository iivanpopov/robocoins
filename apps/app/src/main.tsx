import { TranslateProvider } from "@kanjou/react"
import onestCyrillic from "@robocoins/ui/fonts/onest-cyrillic-wght-normal.woff2?url"
import onestLatin from "@robocoins/ui/fonts/onest-latin-wght-normal.woff2?url"
import pixelifyCyrillic from "@robocoins/ui/fonts/pixelify-sans-cyrillic-wght-normal.woff2?url"
import pixelifyLatin from "@robocoins/ui/fonts/pixelify-sans-latin-wght-normal.woff2?url"
import unboundedCyrillic from "@robocoins/ui/fonts/unbounded-cyrillic-wght-normal.woff2?url"
import unboundedLatin from "@robocoins/ui/fonts/unbounded-latin-wght-normal.woff2?url"
import { ErrorBoundary as SentryErrorBoundary, init as initSentry } from "@sentry/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { createRouter, RouterProvider } from "@tanstack/react-router"
import { DraftFunctions } from "messageformat/functions"
import { StrictMode } from "react"
import { preload } from "react-dom"
import { createRoot } from "react-dom/client"
import messages from "virtual:kanjou/uk/common"

import { initPreloadRecovery } from "#/lib/preload-recovery"
import { AppLink } from "#/routes/-components/app-link"
import { AppToaster } from "#/routes/-components/app-toaster"
import { ErrorComponent } from "#/routes/-components/error-component"
import { NotFoundComponent } from "#/routes/-components/not-found-component"
import { PendingComponent } from "#/routes/-components/pending-component"
import { initApi } from "#/routes/-lib/api"
import { clearSession, queryClient, reportRequestError } from "#/routes/-lib/query"

import { routeTree } from "../generated/routeTree.gen"

preload(onestCyrillic, { as: "font", type: "font/woff2" })
preload(onestLatin, { as: "font", type: "font/woff2" })
preload(pixelifyCyrillic, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
preload(pixelifyLatin, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
preload(unboundedCyrillic, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
preload(unboundedLatin, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })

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
const TRANSLATION_COMPONENTS = { br: () => <br />, a: AppLink, span: "span" as const }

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
        <AppToaster>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </AppToaster>
      </TranslateProvider>
    </SentryErrorBoundary>
  </StrictMode>,
)
