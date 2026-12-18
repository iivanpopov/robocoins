import { createFileRoute, redirect } from '@tanstack/react-router'

import { hasRememberedLogin } from '#/routes/-lib/auth-storage'
import { querySession } from '#/routes/-lib/get-session'
import { queryClient } from '#/routes/-lib/query'

export const Route = createFileRoute('/_authorized')({
  beforeLoad: async () => {
    const user = await querySession(queryClient)
    if (user) return { user }

    let to: '/login' | '/register' = '/register'
    if (hasRememberedLogin()) to = '/login'
    throw redirect({ to })
  },
})
