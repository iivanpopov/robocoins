import type { QueryClient } from '@tanstack/react-query'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'

import '#/assets/styles/global.css'
import 'virtual:uno.css'

import { useSyncReducedMotion } from '#/hooks/use-reduced-motion'
import { NotFoundComponent } from '#/routes/-components/not-found-component'

import styles from './__root.module.css'

const RootComponent = () => {
  useSyncReducedMotion()

  return (
    <div className={styles.viewport}>
      <Outlet />
    </div>
  )
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  notFoundComponent: NotFoundComponent,
  component: RootComponent,
})
