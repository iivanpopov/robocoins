import { createFileRoute, redirect } from '@tanstack/react-router'
import * as v from 'valibot'

import { readExpiringStorage } from '#/lib/local-storage'
import { querySession } from '#/routes/-lib/get-session'
import { queryClient } from '#/routes/-lib/query'

import { DID_REGISTER_STORAGE_KEY } from '../-constants/constants'

export const Route = createFileRoute('/_authorized')({
  beforeLoad: async () => {
    const user = await querySession(queryClient)
    if (user) return { user }

    let to: '/login' | '/register' = '/register'
    if (readExpiringStorage(DID_REGISTER_STORAGE_KEY, v.literal(true)) === true) to = '/login'
    throw redirect({ to })
  },
})
