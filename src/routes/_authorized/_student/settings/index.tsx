import { TranslateProvider } from '@kanjou/react'
import { createFileRoute, useRouteContext, useSearch } from '@tanstack/react-router'
import messages from 'virtual:kanjou/uk/settings'

import { validateGoogleSettingsSearch } from '#/routes/-features/google-oauth'
import { SettingsScreen, StudentCredentialsField } from '#/routes/-features/settings'

const StudentSettingsPage = () => {
  const context = useRouteContext({ from: '/_authorized' })
  const search = useSearch({ from: '/_authorized/_student/settings/' })

  const userId = context.user?.user_id ?? null

  return (
    <TranslateProvider messages={messages}>
      <SettingsScreen
        userId={userId}
        googleNotice={search.google}
        signInPrefix={userId !== null && <StudentCredentialsField userId={userId} />}
      />
    </TranslateProvider>
  )
}

export const Route = createFileRoute('/_authorized/_student/settings/')({
  validateSearch: validateGoogleSettingsSearch,
  component: StudentSettingsPage,
})
