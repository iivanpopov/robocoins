import { useQueryClient } from '@tanstack/react-query'
import { useRouteContext, useSearch } from '@tanstack/react-router'
import { useState } from 'react'

import { useGetStudentCredentialsAuthMeCredentialsGet } from '#/api/hooks/useGetStudentCredentialsAuthMeCredentialsGet'
import { useLogoutAuthLogoutPost } from '#/api/hooks/useLogoutAuthLogoutPost'
import { useMotionPreference } from '#/hooks/use-motion-preference'
import type { PageLayoutVariant } from '#/routes/-components/page-layout'
import { setAnimationsDisabled } from '#/utils/motion'

export const useSettingsPage = () => {
  const context = useRouteContext({ from: '/_authorized' })
  const search = useSearch({ from: '/_authorized/_navigation/settings/' })

  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const motionPreference = useMotionPreference(context.animationsDisabled)
  const queryClient = useQueryClient()
  const isStudent = context.user?.role === 'student'
  const credentialsQuery = useGetStudentCredentialsAuthMeCredentialsGet({
    query: { enabled: isStudent },
  })
  const logoutMutation = useLogoutAuthLogoutPost({
    mutation: {
      retry: false,
      onSuccess: async () => {
        await queryClient.cancelQueries()
        queryClient.clear()
        window.location.assign('/login')
      },
    },
  })

  const handleLogout = () => {
    if (logoutMutation.isPending) return
    logoutMutation.mutate(undefined)
  }

  const handleLogoutDialogOpenChange = (open: boolean) => {
    if (logoutMutation.isPending) return
    if (open) logoutMutation.reset()
    setIsLogoutDialogOpen(open)
  }

  const handleRetryCredentials = () => {
    void credentialsQuery.refetch()
  }

  const handleAnimationsChange = (checked: boolean) => {
    if (motionPreference.systemReducedMotion) return
    if (checked === motionPreference.disabled) return
    setAnimationsDisabled(checked)
  }

  const pageLayoutVariant: PageLayoutVariant = isStudent ? 'comfortable' : 'compact'

  return {
    state: {
      user: context.user,
      isStudent,
      googleNotice: search.google,
      pageLayoutVariant,
      isLogoutDialogOpen,
      animationsReduced: motionPreference.reducedMotion,
      isSystemReducedMotion: motionPreference.systemReducedMotion,
      password: credentialsQuery.data?.access_code ?? '',
      isPasswordLoading: credentialsQuery.isPending,
    },
    queries: { credentials: credentialsQuery },
    mutations: { logout: logoutMutation },
    functions: {
      handleLogout,
      handleRetryCredentials,
      handleLogoutDialogOpenChange,
      handleAnimationsChange,
    },
  }
}
