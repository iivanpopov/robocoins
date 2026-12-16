import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/teacher'

import { getHomePathByRole } from '#/routes/-lib/get-home-path'

const TeacherTranslationLayout = () => {
  return (
    <TranslateProvider messages={messages}>
      <Outlet />
    </TranslateProvider>
  )
}

export const Route = createFileRoute('/_authorized/_teacher')({
  component: TeacherTranslationLayout,
  beforeLoad: ({ context }) => {
    if (!context.user?.role) return
    if (context.user.role === 'teacher') return

    throw redirect({ to: getHomePathByRole(context.user.role) })
  },
})
