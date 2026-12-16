import { useTranslate } from '@kanjou/react'
import { useNavigate } from '@tanstack/react-router'
import { useRef, useState } from 'react'

import { useCreateStudentStudentRegisterPost, useGetCoursesCourseGet } from '#/api/hooks'
import { toast } from '#/components/ui/toast'
import { rememberLogin } from '#/routes/-lib/auth-storage'

import { RegisterStep } from '../../../../-constants'
import { useRegisterDraft } from '../../../register-provider'

export const useStepView = () => {
  const navigate = useNavigate()

  const register = useRegisterDraft()
  const [hasAttemptedFinish, setHasAttemptedFinish] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const isFinishingRef = useRef(false)
  const t = useTranslate()

  const registerMutation = useCreateStudentStudentRegisterPost()
  const coursesQuery = useGetCoursesCourseGet()

  const draft = register.state
  const name = draft.name?.first && draft.name?.last ? `${draft.name.first} ${draft.name.last}` : ''
  const groups = (coursesQuery.data ?? []).flatMap((course) => {
    if (!draft.courseIds?.includes(course.id)) return []
    const group = course.groups?.find((item) => draft.groupIds?.includes(item.id))
    if (!group) return []
    return [{ ...group, courseName: course.name, category: course.category }]
  })
  const hasCompleteSchedule =
    !!groups.length &&
    groups.length === draft.groupIds?.length &&
    (draft.categories?.every((category) => groups.some((group) => group.category === category)) ??
      true)
  const hasIncompleteDraftError =
    hasAttemptedFinish && (!name || !draft.avatar || !hasCompleteSchedule)

  const handleRetryCourses = () => {
    void coursesQuery.refetch()
  }

  const handleFinish = async () => {
    if (!coursesQuery.isSuccess || isFinishingRef.current) return
    if (
      !name ||
      !draft.avatar ||
      !draft.groupIds ||
      !draft.groupIds.length ||
      !hasCompleteSchedule
    ) {
      setHasAttemptedFinish(true)
      return
    }

    isFinishingRef.current = true
    setIsFinishing(true)
    try {
      const response = await registerMutation.mutateAsync({
        body: { name, avatar: draft.avatar, group_ids: draft.groupIds },
      })
      register.setAccessCode(response.access_code)
      register.clearState()
      rememberLogin()
      await navigate({
        to: '/register',
        search: { step: RegisterStep.Success },
        replace: true,
        viewTransition: { types: ['slide-forward'] },
      })
    } catch {
      toast.add({ title: t('error.registration-failed'), type: 'error', timeout: 0 })
    } finally {
      isFinishingRef.current = false
      setIsFinishing(false)
    }
  }

  return {
    state: {
      name,
      avatar: draft.avatar,
      groups,
      hasIncompleteDraftError,
      isFinishing: isFinishing || registerMutation.isPending,
    },
    queries: { courses: coursesQuery },
    mutations: {
      register: registerMutation,
    },
    functions: {
      handleFinish,
      handleRetryCourses,
    },
  }
}
