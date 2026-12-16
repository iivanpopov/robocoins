import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useDisclosure } from '#/hooks/use-disclosure'
import {
  getGoogleLink,
  startGoogleOAuth,
  unlinkGoogleAccount,
} from '#/routes/-features/google-oauth'

export const useGoogleAccountSettings = (userId: number) => {
  const unlinkDialog = useDisclosure()
  const notice = useDisclosure(true)

  const queryClient = useQueryClient()
  const queryKey = ['google-account-link', userId] as const
  const googleLink = useQuery({
    queryKey,
    queryFn: (context) => getGoogleLink(context.signal),
    refetchOnMount: 'always',
    retry: false,
  })
  const startLinkMutation = useMutation({ mutationFn: () => startGoogleOAuth('link') })
  const unlink = useMutation({
    mutationFn: unlinkGoogleAccount,
  })

  const handleRetryStatus = () => {
    void googleLink.refetch()
  }

  const handleStartLink = async () => {
    if (startLinkMutation.isPending) return
    notice.close()
    try {
      await startLinkMutation.mutateAsync()
    } catch {
      return
    }
  }

  const handleUnlinkOpenChange = (isOpen: boolean) => {
    if (unlink.isPending) return
    if (isOpen) unlink.reset()
    unlinkDialog.toggle(isOpen)
  }

  const handleUnlink = async () => {
    if (unlink.isPending) return
    try {
      const link = await unlink.mutateAsync()
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, link)
      unlinkDialog.close()
      notice.close()
    } catch {
      return
    }
  }

  return {
    googleLink,
    startLinkMutation,
    unlink,
    isUnlinkOpen: unlinkDialog.isOpen,
    showNotice: notice.isOpen,
    handleRetryStatus,
    handleStartLink,
    handleUnlinkOpenChange,
    handleUnlink,
  }
}
