import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/admin'

import { getHomePathByRole } from '#/routes/-lib/get-home-path'

const AdminTranslationLayout = () => {
  return (
    <TranslateProvider messages={messages}>
      <Outlet />
    </TranslateProvider>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin')({
  component: AdminTranslationLayout,
  beforeLoad: (props) => {
    if (!props.context.user?.role) return
    if (props.context.user.role === 'admin') return

    throw redirect({ to: getHomePathByRole(props.context.user.role) })
  },
})
