import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useRef } from 'react'

import { useEditStudentAvatarStudentStudentIdAvatarPatch } from '#/api/hooks/useEditStudentAvatarStudentStudentIdAvatarPatch'
import { useEditStudentNicknameStudentStudentIdNicknamePatch } from '#/api/hooks/useEditStudentNicknameStudentStudentIdNicknamePatch'
import {
  getStudentByIdStudentStudentIdGetQueryKey,
  useGetStudentByIdStudentStudentIdGet,
} from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { useForm } from '#/hooks/use-form'
import { AVATARS, type Avatar } from '#/routes/-constants'

import { invalidateStudentProfileCaches } from '../../-lib/invalidate-student-profile-caches'
import { EditStudentAvatarStateSchema, EditStudentNicknameStateSchema } from '../../-schemas'

export const useStudentEditPage = () => {
  const navigate = useNavigate()
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/students/$studentId/edit/',
  })

  const studentId = params.studentId
  const syncedStudentIdRef = useRef<number | null>(null)

  const queryClient = useQueryClient()

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: studentId },
    },
    { query: { throwOnError: true } },
  )

  const nicknameMutation = useEditStudentNicknameStudentStudentIdNicknamePatch({
    mutation: {
      retry: false,
      meta: { expectedErrorStatuses: [403, 422] },
    },
  })

  const avatarMutation = useEditStudentAvatarStudentStudentIdAvatarPatch({
    mutation: {
      retry: false,
      meta: { expectedErrorStatuses: [403, 422] },
    },
  })

  const nicknameForm = useForm({
    initialValues: { nickname: '' },
    schema: EditStudentNicknameStateSchema,
    shouldValidateOnChange: true,
    onChange: () => {
      if (!nicknameMutation.isPending) nicknameMutation.reset()
    },
  })

  const avatarForm = useForm<{ avatar: Avatar }>({
    initialValues: { avatar: AVATARS[0] },
    schema: EditStudentAvatarStateSchema,
    shouldValidateOnChange: true,
    onChange: () => {
      if (!avatarMutation.isPending) avatarMutation.reset()
    },
  })

  const handleSyncStudent = useEffectEvent((nickname: string, avatar: Avatar) => {
    nicknameForm.handleChange('nickname', nickname)
    avatarForm.handleChange('avatar', avatar)
  })

  useEffect(() => {
    const student = studentQuery.data
    if (!student) return
    if (syncedStudentIdRef.current === student.id) return
    syncedStudentIdRef.current = student.id
    handleSyncStudent(
      student.name,
      AVATARS.find((candidate) => candidate === student.avatar) ?? AVATARS[0],
    )
  }, [studentQuery.data])

  const submitNickname = nicknameForm.handleSubmit(async (values) => {
    if (nicknameMutation.isPending) return
    const student = studentQuery.data
    if (!student) return

    const nickname = values.nickname.trim()
    if (nickname === student.name) return

    const path = { student_id: studentId }
    try {
      const data = await nicknameMutation.mutateAsync({
        path,
        body: { new_nickname: nickname },
      })
      queryClient.setQueryData(getStudentByIdStudentStudentIdGetQueryKey({ path }), data)
      await invalidateStudentProfileCaches(queryClient, studentId)
    } catch {
      return
    }
  })

  const submitAvatar = avatarForm.handleSubmit(async (values) => {
    if (avatarMutation.isPending) return
    const student = studentQuery.data
    if (!student) return
    if (values.avatar === currentAvatar) return

    const path = { student_id: studentId }
    try {
      const data = await avatarMutation.mutateAsync({
        path,
        body: { new_avatar: values.avatar },
      })
      queryClient.setQueryData(getStudentByIdStudentStudentIdGetQueryKey({ path }), data)
      await invalidateStudentProfileCaches(queryClient, studentId)
    } catch {
      return
    }
  })

  const handleSubmitNickname = submitNickname
  const handleSubmitAvatar = submitAvatar

  const handleRetryNickname = () => {
    if (nicknameMutation.isPending) return
    nicknameMutation.reset()
    void submitNickname()
  }

  const handleRetryAvatar = () => {
    if (avatarMutation.isPending) return
    avatarMutation.reset()
    void submitAvatar()
  }

  const handleRetry = () => {
    if (studentQuery.isFetching) return
    void studentQuery.refetch()
  }

  const handleBack = () => {
    void navigate({
      to: '/admin/people/students/$studentId',
      params: { studentId },
    })
  }

  const nickname = nicknameForm.values.nickname
  const avatar = avatarForm.values.avatar
  const student = studentQuery.data ?? null
  const currentAvatar = student
    ? (AVATARS.find((candidate) => candidate === student.avatar) ?? AVATARS[0])
    : AVATARS[0]
  const isNicknameUnchanged = !!student && nickname.trim() === student.name
  const canSaveNickname = !!student && !!nickname.trim() && !isNicknameUnchanged
  const isAvatarUnchanged = avatar === currentAvatar

  return {
    state: {
      studentId,
      student,
      nickname,
      avatar,
      currentAvatar,
      isNicknameUnchanged,
      canSaveNickname,
      isAvatarUnchanged,
      isPending: studentQuery.isPending,
      isError: studentQuery.isError,
      isFetching: studentQuery.isFetching,
    },
    queries: { student: studentQuery },
    mutations: { nickname: nicknameMutation, avatar: avatarMutation },
    functions: {
      handleSubmitNickname,
      handleSubmitAvatar,
      handleRetryNickname,
      handleRetryAvatar,
      handleRetry,
      handleBack,
    },
    features: { nicknameForm, avatarForm },
  }
}
