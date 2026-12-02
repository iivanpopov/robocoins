import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { SyntheticEvent } from 'react'

import { getUsersUsersGetQueryKey } from '#/api/hooks/useGetUsersUsersGet'
import { useRegisterTeacherTeacherRegisterPost } from '#/api/hooks/useRegisterTeacherTeacherRegisterPost'
import { toast } from '#/components/ui'
import { useField } from '#/hooks/use-field'

import { TeacherRegistrationSchema } from '../-schemas'
import { getRequestErrorStatus } from '../-utils'

export const useTeacherRegistrationPage = () => {
  const navigate = useNavigate()

  const [isCopied, setIsCopied] = useState(false)
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const t = useTranslate()
  const queryClient = useQueryClient()

  const registerMutation = useRegisterTeacherTeacherRegisterPost({
    mutation: {
      retry: false,
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: getUsersUsersGetQueryKey() })
      },
    },
  })

  const nameField = useField('', {
    schema: TeacherRegistrationSchema.entries.name,
    onChange: () => registerMutation.reset(),
    onSubmit: (value) => {
      if (registerMutation.isPending) return
      registerMutation.mutate({ body: { name: value.trim() } })
    },
  })

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
    }
  }, [])

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (registerMutation.isPending) return
    void nameField.handleSubmit()
  }

  const handleBack = () => {
    if (registerMutation.isPending) return
    void navigate({ to: '/admin/people/teachers' })
  }

  const handleRegisterAnother = () => {
    if (registerMutation.isPending) return
    registerMutation.reset()
    setIsCopied(false)
    nameField.reset()
  }

  const copyAccessCode = async (accessCode: string) => {
    try {
      await navigator.clipboard.writeText(accessCode)
      setIsCopied(true)
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
      copyTimeoutRef.current = setTimeout(() => setIsCopied(false), 2000)
    } catch {
      toast.add({ title: t('admin.teachers.result.copy-error'), type: 'error' })
    }
  }

  const handleCopyCode = () => {
    if (!registerMutation.data) return
    void copyAccessCode(registerMutation.data.access_code)
  }

  return {
    state: {
      result: registerMutation.data ?? null,
      isCopied,
      errorStatus: getRequestErrorStatus(registerMutation.error),
    },
    mutations: { register: registerMutation },
    functions: {
      handleSubmit,
      handleBack,
      handleRegisterAnother,
      handleCopyCode,
    },
    features: { nameField },
  }
}
