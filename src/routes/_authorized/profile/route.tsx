import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/student'

import { getHomePathByRole } from '#/routes/-lib/get-home-path'

const ProfileTranslationLayout = () => {
  return (
    <TranslateProvider messages={messages}>
      <Outlet />
    </TranslateProvider>
  )
}

export const Route = createFileRoute('/_authorized/profile')({
  component: ProfileTranslationLayout,
  beforeLoad: ({ context }) => {
    if (!context.user?.role) return
    if (context.user.role === 'student') return

    throw redirect({ to: getHomePathByRole(context.user.role) })
  },
})
