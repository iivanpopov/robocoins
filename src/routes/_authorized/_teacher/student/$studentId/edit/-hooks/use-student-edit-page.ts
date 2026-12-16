import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import * as v from 'valibot'

import type { StudentNicknameEditRequest } from '#/api/types'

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
import { useDisclosure } from '#/hooks/use-disclosure'
import {
  AVATARS,
  type AvailableAvatarRing,
  type Avatar,
  type AvatarRing,
} from '#/routes/-constants'
import { isAvatarRing } from '#/routes/-lib/avatar-ring'
import { StudentNicknameSchema } from '#/routes/-schemas'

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
  const avatarTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const avatarRingTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const fieldVersionsRef = useRef({ avatar: 0, ring: 0 })
  const inFlightRef = useRef({ avatar: 0, ring: 0 })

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
      },
    })

  const nicknameMutation = useEditStudentNicknameStudentStudentIdNicknamePatch({
    mutation: {
      retry: false,
    },
  })

  const avatarMutation = useEditStudentAvatarStudentStudentIdAvatarPatch({
    mutation: {
      retry: false,
    },
  })

  const avatarRingMutation = useEditStudentAvatarRingStudentStudentIdAvatarRingPatch({
    mutation: {
      retry: false,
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

  const handleSaveNickname = async () => {
    if (nicknameMutation.isPending) return
    const result = v.safeParse(StudentNicknameSchema, nickname)
    if (!result.success) return
    if (!studentQuery.data || studentQuery.data.name === result.output) {
      setNicknameDraft(null)
      return
    }
    const path = { student_id: studentId }
    const body: StudentNicknameEditRequest = { new_nickname: result.output }
    try {
      const data = await nicknameMutation.mutateAsync({ path, body })
      queryClient.setQueryData(getStudentByIdStudentStudentIdGetQueryKey({ path }), data)
      setNicknameDraft(null)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path }),
        }),
        invalidateStudentQueries(queryClient),
      ])
    } catch {
      return
    }
  }

  const saveAvatar = async (nextAvatar: Avatar, version: number) => {
    const path = { student_id: studentId }
    inFlightRef.current.avatar += 1
    try {
      const data = await avatarMutation.mutateAsync({ path, body: { new_avatar: nextAvatar } })
      if (fieldVersionsRef.current.avatar !== version) return
      queryClient.setQueryData(getStudentByIdStudentStudentIdGetQueryKey({ path }), data)
      setAvatarDraft(null)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path }),
        }),
        invalidateStudentQueries(queryClient),
      ])
    } catch {
      return
    } finally {
      inFlightRef.current.avatar -= 1
    }
  }

  const saveAvatarRing = async (nextRing: AvatarRing, version: number) => {
    const path = { student_id: studentId }
    inFlightRef.current.ring += 1
    try {
      const data = await avatarRingMutation.mutateAsync({ path, body: { new_avatar: nextRing } })
      if (fieldVersionsRef.current.ring !== version) return
      queryClient.setQueryData(getStudentByIdStudentStudentIdGetQueryKey({ path }), data)
      setAvatarRingDraft(null)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path }),
        }),
        invalidateStudentQueries(queryClient),
      ])
    } catch {
      return
    } finally {
      inFlightRef.current.ring -= 1
    }
  }

  const handleAvatarTabChange = (tab: 'avatar' | 'ring') => {
    setAvatarTab(tab)
  }

  const handleAvatarSelect = (nextAvatar: Avatar) => {
    const version = ++fieldVersionsRef.current.avatar
    setAvatarDraft(nextAvatar)
    if (!inFlightRef.current.avatar) avatarMutation.reset()
    clearTimeout(avatarTimeoutRef.current)

    if (nextAvatar === persistedAvatar && !inFlightRef.current.avatar) return

    avatarTimeoutRef.current = setTimeout(() => {
      void saveAvatar(nextAvatar, version)
    }, AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS)
  }

  const handleAvatarRingSelect = (nextRing: AvailableAvatarRing) => {
    const version = ++fieldVersionsRef.current.ring
    setAvatarRingDraft(nextRing)
    if (!inFlightRef.current.ring) avatarRingMutation.reset()
    clearTimeout(avatarRingTimeoutRef.current)

    if (nextRing === persistedAvatarRing && !inFlightRef.current.ring) return

    avatarRingTimeoutRef.current = setTimeout(() => {
      void saveAvatarRing(nextRing, version)
    }, AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS)
  }

  const handleRetryAvatar = () => {
    if (avatarMutation.isPending) return
    const nextAvatar = avatarDraft ?? persistedAvatar
    avatarMutation.reset()
    if (nextAvatar === persistedAvatar) return
    void saveAvatar(nextAvatar, ++fieldVersionsRef.current.avatar)
  }

  const handleRetryAvatarRing = () => {
    if (avatarRingMutation.isPending) return
    const nextRing = avatarRingDraft ?? persistedAvatarRing
    avatarRingMutation.reset()
    if (nextRing === persistedAvatarRing) return
    void saveAvatarRing(nextRing, ++fieldVersionsRef.current.ring)
  }

  useEffect(() => {
    return () => {
      clearTimeout(avatarTimeoutRef.current)
      clearTimeout(avatarRingTimeoutRef.current)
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
    void handleConfirmPasswordRegeneration()
  }

  const handleConfirmPasswordRegeneration = async () => {
    if (passwordRegenerationMutation.isPending) return
    passwordDialog.close()
    const path = { student_id: studentId }
    try {
      await passwordRegenerationMutation.mutateAsync({ path })
      await queryClient.invalidateQueries({
        queryKey: showStudentCredentialsStudentStudentIdCredentialsGetQueryKey({ path }),
      })
      await queryClient.invalidateQueries({
        queryKey: regenarateStudentAccessCodeStudentStudentIdAccessCodePatchMutationKey(),
      })
      passwordVisibility.open()
    } catch {
      return
    }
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
