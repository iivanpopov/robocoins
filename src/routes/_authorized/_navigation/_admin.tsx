import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/admin'

import { getHomePath } from '#/routes/-utils'

const AdminTranslationLayout = () => {
  return (
    <TranslateProvider messages={messages}>
      <Outlet />
    </TranslateProvider>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin')({
  component: AdminTranslationLayout,
  beforeLoad: ({ context }) => {
    if (!context.user?.role) return
    if (context.user.role === 'admin') return

    throw redirect({ to: getHomePath(context.user.role) })
  },
})
