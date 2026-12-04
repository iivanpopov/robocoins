import { createFileRoute, redirect } from '@tanstack/react-router'

import { readExpiringStorage } from '#/lib/storage'
import { querySession } from '#/routes/-lib'

import { DID_REGISTER_STORAGE_KEY } from '../-constants'

export const Route = createFileRoute('/_authorized')({
  beforeLoad: async (match) => {
    const user = await querySession(match.context.queryClient)
    if (user) return { user }

    let to: '/login' | '/register' = '/register'
    if (readExpiringStorage(DID_REGISTER_STORAGE_KEY) === true) to = '/login'
    throw redirect({ to })
  },
})
