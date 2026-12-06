import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/student'

import { getHomePath } from '#/routes/-lib'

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

    throw redirect({ to: getHomePath(context.user.role) })
  },
})
