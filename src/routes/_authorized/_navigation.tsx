import { Outlet, createFileRoute } from '@tanstack/react-router'

import { AppNavbar } from './-components/app-navbar'

import styles from './_navigation.module.css'

const NavigationLayout = () => {
  return (
    <div className={styles.layout}>
      <main className={styles.content} data-navigation-scroll>
        <Outlet />
      </main>
      <AppNavbar />
    </div>
  )
}

export const Route = createFileRoute('/_authorized/_navigation')({
  component: NavigationLayout,
})
