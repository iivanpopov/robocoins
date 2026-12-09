import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import * as v from 'valibot'

import { useEditStudentAvatarRingStudentStudentIdAvatarRingPatch } from '#/api/hooks/useEditStudentAvatarRingStudentStudentIdAvatarRingPatch'
import { useEditStudentAvatarStudentStudentIdAvatarPatch } from '#/api/hooks/useEditStudentAvatarStudentStudentIdAvatarPatch'
import { useEditStudentNicknameStudentStudentIdNicknamePatch } from '#/api/hooks/useEditStudentNicknameStudentStudentIdNicknamePatch'
import {
  getStudentByIdStudentStudentIdGetQueryKey,
  useGetStudentByIdStudentStudentIdGet,
} from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import {
  regenarateStudentAccessCodeStudentStudentIdAccessCodePatchMutationKey,
  useRegenarateStudentAccessCodeStudentStudentIdAccessCodePatch,
} from '#/api/hooks/useRegenarateStudentAccessCodeStudentStudentIdAccessCodePatch'
import {
  showStudentCredentialsStudentStudentIdCredentialsGetQueryKey,
  useShowStudentCredentialsStudentStudentIdCredentialsGet,
} from '#/api/hooks/useShowStudentCredentialsStudentStudentIdCredentialsGet'
import type { StudentNicknameEditRequest } from '#/api/types'
import { useDisclosure } from '#/hooks/use-disclosure'
import {
  AVATARS,
  type AvailableAvatarRing,
  type Avatar,
  type AvatarRing,
} from '#/routes/-constants/constants'
import { isAvatarRing } from '#/routes/-lib/avatar-ring'
import { StudentNicknameSchema } from '#/routes/-schemas/student-nickname'

const AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS = 400

export const useStudentEditPage = () => {
  const navigate = useNavigate()
  const params = useParams({ from: '/_authorized/_teacher/student/$studentId/edit/' })
  const search = useSearch({ from: '/_authorized/_teacher/student/$studentId/edit/' })

  const studentId = params.studentId
  const fromGroupId = search.fromGroupId ?? null

  const [nicknameDraft, setNicknameDraft] = useState<string | null>(null)
  const [avatarDraft, setAvatarDraft] = useState<Avatar | null>(null)
  const [avatarRingDraft, setAvatarRingDraft] = useState<AvatarRing | null>(null)
  const [avatarTab, setAvatarTab] = useState<'avatar' | 'ring'>('avatar')
  const passwordDialog = useDisclosure()
  const passwordVisibility = useDisclosure()
  const avatarTimeoutReference = useRef<ReturnType<typeof setTimeout>>(undefined)
  const avatarRingTimeoutReference = useRef<ReturnType<typeof setTimeout>>(undefined)

  const queryClient = useQueryClient()

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: studentId },
    },
    { query: { throwOnError: true } },
  )

  const credentialsQuery = useShowStudentCredentialsStudentStudentIdCredentialsGet(
    {
      path: { student_id: studentId },
    },
    {
      query: {
        retry: false,
        staleTime: 0,
      },
    },
  )

  const passwordRegenerationMutation =
    useRegenarateStudentAccessCodeStudentStudentIdAccessCodePatch({
      mutation: {
        retry: false,
        onSuccess: async (_data, variables) => {
          await queryClient.invalidateQueries({
            queryKey: showStudentCredentialsStudentStudentIdCredentialsGetQueryKey({
              path: variables.path,
            }),
          })
          await queryClient.invalidateQueries({
            queryKey: regenarateStudentAccessCodeStudentStudentIdAccessCodePatchMutationKey(),
          })
          passwordVisibility.open()
        },
      },
    })

  const nicknameMutation = useEditStudentNicknameStudentStudentIdNicknamePatch({
    mutation: {
      retry: false,
      onSuccess: async (data, variables) => {
        queryClient.setQueryData(
          getStudentByIdStudentStudentIdGetQueryKey({ path: variables.path }),
          data,
        )
        setNicknameDraft(null)
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path: variables.path }),
          }),
          invalidateStudentQueries(queryClient),
        ])
      },
    },
  })

  const avatarMutation = useEditStudentAvatarStudentStudentIdAvatarPatch({
    mutation: {
      retry: false,
      onSuccess: async (data, variables) => {
        queryClient.setQueryData(
          getStudentByIdStudentStudentIdGetQueryKey({ path: variables.path }),
          data,
        )
        setAvatarDraft(null)
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path: variables.path }),
          }),
          invalidateStudentQueries(queryClient),
        ])
      },
    },
  })

  const avatarRingMutation = useEditStudentAvatarRingStudentStudentIdAvatarRingPatch({
    mutation: {
      retry: false,
      onSuccess: async (data, variables) => {
        queryClient.setQueryData(
          getStudentByIdStudentStudentIdGetQueryKey({ path: variables.path }),
          data,
        )
        setAvatarRingDraft(null)
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path: variables.path }),
          }),
          invalidateStudentQueries(queryClient),
        ])
      },
    },
  })

  const invalidateStudentQueries = (client: QueryClient) => {
    return Promise.all([
      client.invalidateQueries({ queryKey: [{ url: '/group/id/:group_id' }] }),
      client.invalidateQueries({ queryKey: [{ url: '/student' }] }),
    ])
  }

  const handleNicknameChange = (value: string) => {
    if (nicknameMutation.isPending) return
    setNicknameDraft(value)
  }

  const handleSaveNickname = () => {
    if (nicknameMutation.isPending) return
    const result = v.safeParse(StudentNicknameSchema, nickname)
    if (!result.success) return
    if (!studentQuery.data || studentQuery.data.name === result.output) {
      setNicknameDraft(null)
      return
    }
    const body: StudentNicknameEditRequest = { new_nickname: result.output }
    nicknameMutation.mutate({ path: { student_id: studentId }, body })
  }

  const handleAvatarTabChange = (tab: 'avatar' | 'ring') => {
    setAvatarTab(tab)
  }

  const handleAvatarSelect = (nextAvatar: Avatar) => {
    setAvatarDraft(nextAvatar)
    avatarMutation.reset()
    clearTimeout(avatarTimeoutReference.current)

    if (nextAvatar === persistedAvatar) return

    avatarTimeoutReference.current = setTimeout(() => {
      avatarMutation.mutate({
        path: { student_id: studentId },
        body: { new_avatar: nextAvatar },
      })
    }, AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS)
  }

  const handleAvatarRingSelect = (nextRing: AvailableAvatarRing) => {
    setAvatarRingDraft(nextRing)
    avatarRingMutation.reset()
    clearTimeout(avatarRingTimeoutReference.current)

    if (nextRing === persistedAvatarRing) return

    avatarRingTimeoutReference.current = setTimeout(() => {
      avatarRingMutation.mutate({
        path: { student_id: studentId },
        body: { new_avatar: nextRing },
      })
    }, AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS)
  }

  const handleRetryAvatar = () => {
    if (avatarMutation.isPending) return
    const nextAvatar = avatarDraft ?? persistedAvatar
    avatarMutation.reset()
    if (nextAvatar === persistedAvatar) return
    avatarMutation.mutate({
      path: { student_id: studentId },
      body: { new_avatar: nextAvatar },
    })
  }

  const handleRetryAvatarRing = () => {
    if (avatarRingMutation.isPending) return
    const nextRing = avatarRingDraft ?? persistedAvatarRing
    avatarRingMutation.reset()
    if (nextRing === persistedAvatarRing) return
    avatarRingMutation.mutate({
      path: { student_id: studentId },
      body: { new_avatar: nextRing },
    })
  }

  useEffect(() => {
    return () => {
      clearTimeout(avatarTimeoutReference.current)
      clearTimeout(avatarRingTimeoutReference.current)
    }
  }, [])

  const handlePasswordDialogOpenChange = (isOpen: boolean) => {
    passwordDialog.toggle(isOpen)
  }

  const handleOpenPasswordDialog = () => {
    if (passwordDialog.isOpen) return
    passwordDialog.open()
  }

  const handleTogglePassword = () => {
    passwordVisibility.toggle()
  }

  const handleRetryPasswordRegeneration = () => {
    if (passwordRegenerationMutation.isPending) return
    passwordRegenerationMutation.reset()
    handleConfirmPasswordRegeneration()
  }

  const handleConfirmPasswordRegeneration = () => {
    if (passwordRegenerationMutation.isPending) return
    passwordDialog.close()
    passwordRegenerationMutation.mutate({ path: { student_id: studentId } })
  }

  const handleRetryStudent = () => {
    void studentQuery.refetch()
  }

  const handleBack = () => {
    if (fromGroupId) {
      void navigate({ to: '/group/$groupId', params: { groupId: String(fromGroupId) } })
      return
    }
    void navigate({ to: '/group' })
  }

  const handleAssignmentSuccess = () => {
    void studentQuery.refetch()
  }

  const profile = studentQuery.data
  const persistedAvatar = AVATARS.find((candidate) => candidate === profile?.avatar) ?? AVATARS[0]
  const persistedAvatarRing: AvatarRing = isAvatarRing(profile?.avatar_ring)
    ? profile.avatar_ring
    : 'none'
  const avatar = avatarDraft ?? persistedAvatar
  const avatarRing = avatarRingDraft ?? persistedAvatarRing
  const nickname = nicknameDraft ?? profile?.name ?? ''
  const password = credentialsQuery.data?.access_code ?? ''
  const passwordInputType = passwordVisibility.isOpen ? 'text' : 'password'

  return {
    state: {
      studentId,
      fromGroupId,
      isAvailable: !!profile,
      name: profile?.name ?? '',
      avatar,
      avatarRing,
      persistedAvatarRing,
      avatarTab,
      groupIds: profile?.group_ids ?? [],
      nickname,
      canSaveNickname: !!(nickname.trim() && nickname.trim() !== (profile?.name ?? '')),
      isPasswordDialogOpen: passwordDialog.isOpen,
      isPasswordVisible: passwordVisibility.isOpen,
      password,
      passwordInputType,
    },
    queries: { student: studentQuery, credentials: credentialsQuery },
    mutations: {
      nickname: nicknameMutation,
      avatar: avatarMutation,
      avatarRing: avatarRingMutation,
      passwordRegeneration: passwordRegenerationMutation,
    },
    functions: {
      handleNicknameChange,
      handleSaveNickname,
      handleAvatarTabChange,
      handleAvatarSelect,
      handleAvatarRingSelect,
      handleRetryAvatar,
      handleRetryAvatarRing,
      handlePasswordDialogOpenChange,
      handleOpenPasswordDialog,
      handleTogglePassword,
      handleConfirmPasswordRegeneration,
      handleRetryPasswordRegeneration,
      handleRetryStudent,
      handleBack,
      handleAssignmentSuccess,
    },
  }
}
