import { useQueryClient } from '@tanstack/react-query'
import { useBlocker, useNavigate, useRouteContext, useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import * as v from 'valibot'

import type { StudentProfileResponse } from '#/api/types'

import { useEditStudentAvatarRingStudentStudentIdAvatarRingPatch } from '#/api/hooks/useEditStudentAvatarRingStudentStudentIdAvatarRingPatch'
import { useEditStudentAvatarStudentStudentIdAvatarPatch } from '#/api/hooks/useEditStudentAvatarStudentStudentIdAvatarPatch'
import { useEditStudentNicknameStudentStudentIdNicknamePatch } from '#/api/hooks/useEditStudentNicknameStudentStudentIdNicknamePatch'
import { getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey } from '#/api/hooks/useGetBalanceLeaderboardStudentLeaderboardBalanceGet'
import { getCurrentUserAuthMeGetQueryKey } from '#/api/hooks/useGetCurrentUserAuthMeGet'
import {
  getStudentByIdStudentStudentIdGetQueryKey,
  useGetStudentByIdStudentStudentIdGet,
} from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { useDisclosure } from '#/hooks/use-disclosure'
import {
  AVATARS,
  type AvailableAvatarRing,
  type Avatar,
  type AvatarRing,
} from '#/routes/-constants'
import { isAvatarRing, isAvatarRingAvailable } from '#/routes/-lib/avatar-ring'
import { StudentNicknameSchema } from '#/routes/-schemas'

import {
  PROFILE_FIELDS,
  type ProfileEditorTab,
  type ProfileField,
  type ProfileFieldSaveState,
} from '../-lib/profile-editor'

const AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS = 400

const INITIAL_FIELD_SAVE_STATES: Record<ProfileField, ProfileFieldSaveState> = {
  nickname: 'idle',
  avatar: 'idle',
  ring: 'idle',
}

const getPersistedAvatar = (profile: StudentProfileResponse | null): Avatar => {
  return AVATARS.find((candidate) => candidate === profile?.avatar) ?? AVATARS[0]
}

const getPersistedRing = (profile: StudentProfileResponse | null): AvatarRing => {
  const ring = profile?.avatar_ring
  return isAvatarRing(ring) ? ring : 'none'
}

const hasProfileChanges = (
  profile: StudentProfileResponse | null,
  isEditing: boolean,
  nicknameDraft: string,
  avatarDraft: Avatar,
  ringDraft: AvatarRing,
) => {
  return (
    isEditing &&
    (nicknameDraft.trim() !== (profile?.name ?? '') ||
      avatarDraft !== getPersistedAvatar(profile) ||
      ringDraft !== getPersistedRing(profile))
  )
}

export const useProfilePage = () => {
  const navigate = useNavigate()
  const context = useRouteContext({ from: '/_authorized' })
  const router = useRouter()
  const queryClient = useQueryClient()

  const dirtyRef = useRef(false)
  const avatarTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const ringTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const fieldVersionsRef = useRef({ avatar: 0, ring: 0 })
  const inFlightRef = useRef({ avatar: 0, ring: 0 })

  const blocker = useBlocker({
    shouldBlockFn: () => dirtyRef.current,
    enableBeforeUnload: () => dirtyRef.current,
    withResolver: true,
  })

  const editing = useDisclosure()
  const [activeTab, setActiveTab] = useState<ProfileEditorTab>('avatar')
  const [nicknameDraft, setNicknameDraft] = useState('')
  const [avatarDraft, setAvatarDraft] = useState<Avatar>(AVATARS[0])
  const [ringDraft, setRingDraft] = useState<AvatarRing>('none')
  const [fieldSaveStates, setFieldSaveStates] =
    useState<Record<ProfileField, ProfileFieldSaveState>>(INITIAL_FIELD_SAVE_STATES)

  const studentId = (context.user as StudentProfileResponse).id

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: studentId },
    },
    { query: { throwOnError: true } },
  )
  const profile = studentQuery.data ?? null

  const nicknameMutation = useEditStudentNicknameStudentStudentIdNicknamePatch({
    mutation: { retry: false },
  })
  const avatarMutation = useEditStudentAvatarStudentStudentIdAvatarPatch({
    mutation: { retry: false },
  })
  const ringMutation = useEditStudentAvatarRingStudentStudentIdAvatarRingPatch({
    mutation: { retry: false },
  })

  useEffect(() => {
    dirtyRef.current = hasProfileChanges(
      profile,
      editing.isOpen,
      nicknameDraft,
      avatarDraft,
      ringDraft,
    )
  }, [editing.isOpen, nicknameDraft, avatarDraft, ringDraft, profile])

  useEffect(() => {
    return () => {
      clearTimeout(avatarTimeoutRef.current)
      clearTimeout(ringTimeoutRef.current)
    }
  }, [])

  const handleBack = () => {
    if (editing.isOpen) {
      handleCancelEditing()
      return
    }
    void navigate({ to: '/' })
  }

  const handleRetry = () => {
    if (studentQuery.isError && !studentQuery.isFetching) void studentQuery.refetch()
  }

  const handleStartEditing = () => {
    if (!profile || isSaving) return
    setNicknameDraft(profile.name)
    setAvatarDraft(persistedAvatar)
    setRingDraft(persistedRing)
    setActiveTab('avatar')
    setFieldSaveStates(INITIAL_FIELD_SAVE_STATES)
    editing.open()
  }

  const handleCancelEditing = () => {
    if (isSaving) return
    clearTimeout(avatarTimeoutRef.current)
    clearTimeout(ringTimeoutRef.current)
    setNicknameDraft(persistedNickname)
    setAvatarDraft(persistedAvatar)
    setRingDraft(persistedRing)
    setActiveTab('avatar')
    setFieldSaveStates(INITIAL_FIELD_SAVE_STATES)
    editing.close()
  }

  const handleNicknameChange = (value: string) => {
    if (nicknameMutation.isPending) return
    setNicknameDraft(value)
    resetFieldSaveState('nickname')
  }

  const savePersonalizationField = async (
    field: 'avatar' | 'ring',
    value: Avatar | AvailableAvatarRing,
    version: number,
  ) => {
    const path = { student_id: studentId }
    inFlightRef.current[field] += 1
    setFieldSaveStates((current) => ({ ...current, [field]: 'pending' }))
    try {
      const data =
        field === 'avatar'
          ? await avatarMutation.mutateAsync({ path, body: { new_avatar: value } })
          : await ringMutation.mutateAsync({ path, body: { new_avatar: value } })
      if (fieldVersionsRef.current[field] !== version) return
      queryClient.setQueryData(
        getStudentByIdStudentStudentIdGetQueryKey({ path: { student_id: studentId } }),
        data,
      )
      setFieldSaveStates((current) => ({ ...current, [field]: 'saved' }))
      await syncProfileCaches()
    } catch {
      if (fieldVersionsRef.current[field] === version) {
        setFieldSaveStates((current) => ({ ...current, [field]: 'error' }))
      }
    } finally {
      inFlightRef.current[field] -= 1
    }
  }

  const handleAvatarSelect = (avatar: Avatar) => {
    const version = ++fieldVersionsRef.current.avatar
    setAvatarDraft(avatar)
    clearTimeout(avatarTimeoutRef.current)

    if (!inFlightRef.current.avatar) resetFieldSaveState('avatar')
    if (avatar === persistedAvatar && !inFlightRef.current.avatar) return

    avatarTimeoutRef.current = setTimeout(() => {
      void savePersonalizationField('avatar', avatar, version)
    }, AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS)
  }

  const handleRingSelect = (ring: AvailableAvatarRing) => {
    if (!isAvatarRingAvailable(ring)) return
    const version = ++fieldVersionsRef.current.ring
    setRingDraft(ring)
    clearTimeout(ringTimeoutRef.current)

    if (!inFlightRef.current.ring) resetFieldSaveState('ring')
    if (ring === persistedRing && !inFlightRef.current.ring) return

    ringTimeoutRef.current = setTimeout(() => {
      void savePersonalizationField('ring', ring, version)
    }, AVATAR_SAVE_DEBOUNCE_IN_MILLISECONDS)
  }

  const handleTabChange = (tab: ProfileEditorTab) => {
    setActiveTab(tab)
  }

  const handleSaveNickname = () => {
    if (nicknameMutation.isPending || !profile) return
    const result = v.safeParse(StudentNicknameSchema, nicknameDraft)
    if (!result.success) {
      setFieldSaveStates((current) => ({ ...current, nickname: 'error' }))
      return
    }
    if (result.output === persistedNickname) {
      setNicknameDraft(persistedNickname)
      resetFieldSaveState('nickname')
      return
    }
    void saveNickname(result.output)
  }

  const saveNickname = async (nickname: string) => {
    setFieldSaveStates((current) => ({ ...current, nickname: 'pending' }))
    try {
      const data = await nicknameMutation.mutateAsync({
        path: { student_id: studentId },
        body: { new_nickname: nickname },
      })
      queryClient.setQueryData(
        getStudentByIdStudentStudentIdGetQueryKey({ path: { student_id: studentId } }),
        data,
      )
      setNicknameDraft(data.name)
      setFieldSaveStates((current) => ({ ...current, nickname: 'saved' }))
      await syncProfileCaches()
    } catch {
      setFieldSaveStates((current) => ({ ...current, nickname: 'error' }))
    }
  }

  const syncProfileCaches = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path: { student_id: studentId } }),
      }),
      queryClient.invalidateQueries({ queryKey: getCurrentUserAuthMeGetQueryKey() }),
      queryClient.invalidateQueries({ queryKey: ['session'] }),
      queryClient.invalidateQueries({ queryKey: [{ url: '/student' }] }),
      queryClient.invalidateQueries({ queryKey: [{ url: '/group/id/:group_id' }] }),
      queryClient.invalidateQueries({
        queryKey: getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey(),
      }),
    ]).catch(() => undefined)
    await router.invalidate().catch(() => undefined)
  }

  const resetFieldSaveState = (field: ProfileField) => {
    setFieldSaveStates((current) =>
      current[field] === 'idle' ? current : { ...current, [field]: 'idle' },
    )
  }

  const handleNavigationDialogOpenChange = (isOpen: boolean) => {
    if (isOpen || blocker.status !== 'blocked') return
    blocker.reset()
  }

  const handleConfirmNavigation = () => {
    if (blocker.status !== 'blocked') return
    blocker.proceed()
  }

  const persistedNickname = profile?.name ?? ''
  const persistedAvatar = getPersistedAvatar(profile)
  const persistedRing = getPersistedRing(profile)
  const avatarRing = profile?.avatar_ring ?? null
  const isSaving =
    PROFILE_FIELDS.some((field) => fieldSaveStates[field] === 'pending') ||
    avatarMutation.isPending ||
    ringMutation.isPending ||
    nicknameMutation.isPending
  const isNicknameSaving = fieldSaveStates.nickname === 'pending'
  const isNicknameEmpty = !nicknameDraft.trim()
  const hasNicknameChanges = nicknameDraft.trim() !== persistedNickname
  const isNavigationBlocked = blocker.status === 'blocked'

  return {
    state: {
      profile,
      avatar: persistedAvatar,
      avatarRing,
      isEditing: editing.isOpen,
      activeTab,
      nicknameDraft,
      avatarDraft,
      ringDraft,
      persistedRing,
      fieldSaveStates,
      isNicknameSaving,
      isNicknameEmpty,
      hasNicknameChanges,
      isNavigationBlocked,
    },
    queries: { student: studentQuery },
    functions: {
      handleBack,
      handleRetry,
      handleStartEditing,
      handleCancelEditing,
      handleNicknameChange,
      handleAvatarSelect,
      handleRingSelect,
      handleTabChange,
      handleSaveNickname,
      handleNavigationDialogOpenChange,
      handleConfirmNavigation,
    },
  }
}
