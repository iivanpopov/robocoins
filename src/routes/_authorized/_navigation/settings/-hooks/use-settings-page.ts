import { setUser } from '@sentry/react'
import { useQueryClient } from '@tanstack/react-query'
import { useRouteContext, useSearch } from '@tanstack/react-router'

import { useGetStudentCredentialsAuthMeCredentialsGet } from '#/api/hooks/useGetStudentCredentialsAuthMeCredentialsGet'
import { useLogoutAuthLogoutPost } from '#/api/hooks/useLogoutAuthLogoutPost'
import { useDisclosure } from '#/hooks/use-disclosure'
import { usePrefersReducedMotion } from '#/hooks/use-reduced-motion'
import { setReducedMotion } from '#/lib/motion'
import { clearStudentStorage } from '#/routes/-lib/auth-storage'
import { isSessionError } from '#/routes/-lib/request-error'

export const useSettingsPage = () => {
  const context = useRouteContext({ from: '/_authorized' })
  const search = useSearch({ from: '/_authorized/_navigation/settings/' })

  const logoutDialog = useDisclosure()
  const reducedMotion = usePrefersReducedMotion()
  const queryClient = useQueryClient()
  const isStudent = context.user?.role === 'student'
  const credentialsQuery = useGetStudentCredentialsAuthMeCredentialsGet({
    query: { enabled: isStudent },
  })
  const logoutMutation = useLogoutAuthLogoutPost({
    mutation: {
      retry: false,
    },
  })

  const handleLogout = async () => {
    if (logoutMutation.isPending) return
    try {
      await logoutMutation.mutateAsync(undefined)
    } catch (error) {
      if (!isSessionError(error)) return
    }
    await queryClient.cancelQueries()
    queryClient.clear()
    setUser(null)
    clearStudentStorage()
    window.location.replace('/login')
  }

  const handleLogoutDialogOpenChange = (isOpen: boolean) => {
    if (logoutMutation.isPending) return
    if (isOpen) logoutMutation.reset()
    logoutDialog.toggle(isOpen)
  }

  const handleRetryCredentials = () => {
    void credentialsQuery.refetch()
  }

  const handleAnimationsChange = (isChecked: boolean) => {
    if (reducedMotion.isReducedBySystem) return
    if (isChecked === reducedMotion.isReducedByUser) return
    setReducedMotion(isChecked)
  }

  return {
    state: {
      user: context.user,
      isStudent,
      googleNotice: search.google,
      isLogoutDialogOpen: logoutDialog.isOpen,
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
