import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, useRouteContext, useSearch } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/settings'

import { validateGoogleSettingsSearch } from '#/routes/-features/google-oauth'
import { SettingsScreen } from '#/routes/-features/settings'

const TeacherSettingsPage = () => {
  const context = useRouteContext({ from: '/_authorized' })
  const search = useSearch({ from: '/_authorized/_teacher/_navigation/teacher/settings/' })

  return (
    <TranslateProvider messages={messages}>
      <SettingsScreen userId={context.user?.user_id ?? null} googleNotice={search.google} />
    </TranslateProvider>
  )
}

export const Route = createFileRoute('/_authorized/_teacher/_navigation/teacher/settings/')({
  validateSearch: validateGoogleSettingsSearch,
  component: TeacherSettingsPage,
})
