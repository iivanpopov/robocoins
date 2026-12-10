import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { getUsersUsersGetQueryKey } from '#/api/hooks/useGetUsersUsersGet'
import { useRegisterTeacherTeacherRegisterPost } from '#/api/hooks/useRegisterTeacherTeacherRegisterPost'
import { toast } from '#/components/ui'
import { useForm } from '#/hooks/use-form'

import { TeacherRegistrationSchema } from '../-schemas/teacher-registration'

export const useTeacherRegistrationPage = () => {
  const navigate = useNavigate()

  const [isCopied, setIsCopied] = useState(false)
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const t = useTranslate()
  const queryClient = useQueryClient()

  const registerMutation = useRegisterTeacherTeacherRegisterPost({
    mutation: {
      retry: false,
    },
  })

  const form = useForm({
    initialValues: { name: '' },
    schema: TeacherRegistrationSchema,
    shouldValidateOnChange: true,
    onChange: () => registerMutation.reset(),
  })

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
    }
  }, [])

  const handleSubmit = form.handleSubmit(async (values) => {
    if (registerMutation.isPending) return
    try {
      await registerMutation.mutateAsync({ body: { name: values.name.trim() } })
      await queryClient.invalidateQueries({ queryKey: getUsersUsersGetQueryKey() })
    } catch {
      return
    }
  })

  const handleBack = () => {
    if (registerMutation.isPending) return
    void navigate({ to: '/admin/people/teachers' })
  }

  const handleRegisterAnother = () => {
    if (registerMutation.isPending) return
    registerMutation.reset()
    setIsCopied(false)
    form.reset()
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
    },
    mutations: { register: registerMutation },
    functions: {
      handleSubmit,
      handleBack,
      handleRegisterAnother,
      handleCopyCode,
    },
    features: { form },
  }
}
