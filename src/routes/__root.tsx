import { TranslateProvider } from '@kanjou/react'
import type { QueryClient } from '@tanstack/react-query'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/common'

import { Toaster } from '#/components/ui/toast'

import '#/assets/styles/global.css'
import 'virtual:uno.css'

import { useSyncReducedMotion } from '#/hooks/use-reduced-motion'
import { NotFoundComponent } from '#/routes/-components/not-found-component'
import { translationComponents, translationFunctions } from '#/routes/-lib/translations'

import styles from './__root.module.css'

const RootComponent = () => {
  useSyncReducedMotion()

  return (
    <TranslateProvider
      locale="uk"
      messages={messages}
      functions={translationFunctions}
      components={translationComponents}
    >
      <Toaster>
        <div className={styles.viewport}>
          <Outlet />
        </div>
      </Toaster>
    </TranslateProvider>
  )
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  notFoundComponent: NotFoundComponent,
  component: RootComponent,
})
