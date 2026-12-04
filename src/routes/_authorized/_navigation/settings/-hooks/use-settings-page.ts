import { useQueryClient } from '@tanstack/react-query'
import { useRouteContext, useSearch } from '@tanstack/react-router'
import { useState } from 'react'

import { useGetStudentCredentialsAuthMeCredentialsGet } from '#/api/hooks/useGetStudentCredentialsAuthMeCredentialsGet'
import { useLogoutAuthLogoutPost } from '#/api/hooks/useLogoutAuthLogoutPost'
import { usePrefersReducedMotion } from '#/hooks/use-reduced-motion'
import { setReducedMotion } from '#/lib/motion'
import type { PageLayoutVariant } from '#/routes/-components/page-layout'

export const useSettingsPage = () => {
  const context = useRouteContext({ from: '/_authorized' })
  const search = useSearch({ from: '/_authorized/_navigation/settings/' })

  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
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

  const handleLogoutDialogOpenChange = (isOpen: boolean) => {
    if (logoutMutation.isPending) return
    if (isOpen) logoutMutation.reset()
    setIsLogoutDialogOpen(isOpen)
  }

  const handleRetryCredentials = () => {
    void credentialsQuery.refetch()
  }

  const handleAnimationsChange = (isChecked: boolean) => {
    if (reducedMotion.isReducedBySystem) return
    if (isChecked === reducedMotion.isReducedByUser) return
    setReducedMotion(isChecked)
  }

  const pageLayoutVariant: PageLayoutVariant = isStudent ? 'comfortable' : 'compact'

  return {
    state: {
      user: context.user,
      isStudent,
      googleNotice: search.google,
      pageLayoutVariant,
      isLogoutDialogOpen,
      animationsReduced: reducedMotion.isReduced,
      isSystemReducedMotion: reducedMotion.isReducedBySystem,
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
