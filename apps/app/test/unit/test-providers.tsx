import type { ComponentProps, ReactNode } from "react"
import { TranslateProvider } from "@kanjou/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { DraftFunctions } from "messageformat/functions"
import { useState } from "react"
import messages from "virtual:kanjou/uk/common"

import { AppToaster } from "#/routes/-components/app-toaster"

const TRANSLATION_FUNCTIONS = { ...DraftFunctions }
const TRANSLATION_COMPONENTS = { br: () => <br /> }

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })

export interface TestProvidersProps {
  children: ReactNode
  queryClient?: QueryClient
  messages?: ComponentProps<typeof TranslateProvider>["messages"]
}

export const TestProviders = ({
  children,
  queryClient,
  messages: extraMessages,
}: TestProvidersProps) => {
  // oxlint-disable-next-line react/hook-use-state
  const [client] = useState(() => queryClient ?? createTestQueryClient())
  const resolvedMessages = extraMessages ? { ...messages, ...extraMessages } : messages

  return (
    <TranslateProvider
      locale="uk"
      messages={resolvedMessages}
      functions={TRANSLATION_FUNCTIONS}
      components={TRANSLATION_COMPONENTS}
    >
      <AppToaster>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </AppToaster>
    </TranslateProvider>
  )
}
