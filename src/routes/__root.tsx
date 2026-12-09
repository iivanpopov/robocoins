import { Outlet, createRootRoute } from '@tanstack/react-router'
import { useLayoutEffect } from 'react'

import '#/assets/styles/global.css'
import 'virtual:uno.css'

import { usePrefersReducedMotion } from '#/hooks/use-reduced-motion'
import { NotFoundComponent } from '#/routes/-components/not-found-component'

import styles from './__root.module.css'

const RootComponent = () => {
  const reducedMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reducedMotion.isReducedByUser)
  }, [reducedMotion.isReducedByUser])

  return (
    <div className={styles.viewport}>
      <Outlet />
    </div>
  )
}

export const Route = createRootRoute({
  notFoundComponent: NotFoundComponent,
  component: RootComponent,
})
