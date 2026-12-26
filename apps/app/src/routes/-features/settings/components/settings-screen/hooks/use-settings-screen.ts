import { setReducedMotion } from "@robocoins/ui/motion"
import { usePrefersReducedMotion } from "@robocoins/ui/use-reduced-motion"
import { setUser } from "@sentry/react"
import { useQueryClient } from "@tanstack/react-query"

import { useLogoutAuthLogoutPost } from "#/api/hooks/useLogoutAuthLogoutPost"
import { useDisclosure } from "#/hooks/use-disclosure"
import { clearStudentStorage } from "#/routes/-lib/auth-storage"
import { isSessionError } from "#/routes/-lib/request-error"

export const useSettingsScreen = () => {
  const logoutDialog = useDisclosure()
  const reducedMotion = usePrefersReducedMotion()
  const queryClient = useQueryClient()
  const logoutMutation = useLogoutAuthLogoutPost({
    mutation: {
      retry: false,
    },
  })

  const handleLogout = async () => {
    if (logoutMutation.isPending) return
    try {
      await logoutMutation.mutateAsync()
    } catch (error) {
      if (!isSessionError(error)) return
    }
    await queryClient.cancelQueries()
    queryClient.clear()
    setUser(null)
    clearStudentStorage()
    window.location.replace("/login")
  }

  const handleLogoutDialogOpenChange = (isOpen: boolean) => {
    if (logoutMutation.isPending) return
    if (isOpen) logoutMutation.reset()
    logoutDialog.toggle(isOpen)
  }

  const handleAnimationsChange = (isChecked: boolean) => {
    if (reducedMotion.isReducedBySystem) return
    if (isChecked === reducedMotion.isReducedByUser) return
    setReducedMotion(isChecked)
  }

  return {
    state: {
      isLogoutDialogOpen: logoutDialog.isOpen,
      animationsReduced: reducedMotion.isReduced,
      isSystemReducedMotion: reducedMotion.isReducedBySystem,
    },
    mutations: { logout: logoutMutation },
    functions: {
      handleLogout,
      handleLogoutDialogOpenChange,
      handleAnimationsChange,
    },
  }
}
