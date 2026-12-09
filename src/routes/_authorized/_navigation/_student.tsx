import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/student'

import { getHomePath } from '#/routes/-lib/get-home-path'

const StudentTranslationLayout = () => {
  return (
    <TranslateProvider messages={messages}>
      <Outlet />
    </TranslateProvider>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_student')({
  component: StudentTranslationLayout,
  beforeLoad: (props) => {
    if (!props.context.user?.role) return
    if (props.context.user.role === 'student') return

    throw redirect({ to: getHomePath(props.context.user.role) })
  },
})
