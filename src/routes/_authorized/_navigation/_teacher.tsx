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

export const Route = createFileRoute('/_authorized/_navigation/_teacher')({
  component: TeacherTranslationLayout,
  beforeLoad: (props) => {
    if (!props.context.user?.role) return
    if (props.context.user.role === 'teacher') return

    throw redirect({ to: getHomePathByRole(props.context.user.role) })
  },
})
