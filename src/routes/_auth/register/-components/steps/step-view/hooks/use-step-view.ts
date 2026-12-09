import { useTranslate } from '@kanjou/react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { useCreateStudentStudentRegisterPost, useGetCoursesCourseGet } from '#/api/hooks'
import { toast } from '#/components/ui/toast'
import { writeExpiringStorage } from '#/lib/local-storage'
import { DID_REGISTER_STORAGE_KEY, STORAGE_YEAR_TTL_IN_MS } from '#/routes/-constants/constants'

import { RegisterStep } from '../../../../-constants/enum'
import { registerDraft } from '../../../../-lib/register-draft'
import { useRegisterDraft } from '../../../register-provider'

export const useStepView = () => {
  const navigate = useNavigate()

  const register = useRegisterDraft()
  const [hasAttemptedFinish, setHasAttemptedFinish] = useState(false)
  const t = useTranslate()

  const registerMutation = useCreateStudentStudentRegisterPost({
    mutation: {
      onSuccess: async (response) => {
        register.setAccessCode(response.access_code)
        registerDraft.clear()
        writeExpiringStorage(DID_REGISTER_STORAGE_KEY, true, STORAGE_YEAR_TTL_IN_MS)
        await navigate({
          to: '/register',
          search: { step: RegisterStep.Success },
          replace: true,
          viewTransition: { types: ['slide-forward'] },
        })
      },
      onError: () => {
        toast.add({ title: t('error.registration-failed'), type: 'error', timeout: 0 })
      },
    },
  })
  const coursesQuery = useGetCoursesCourseGet()

  const draft = register.state
  const name = draft.name ? `${draft.name.first} ${draft.name.last}` : ''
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

  const handleFinish = () => {
    if (!coursesQuery.isSuccess || registerMutation.isPending) return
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

    registerMutation.mutate({ body: { name, avatar: draft.avatar, group_ids: draft.groupIds } })
  }

  return {
    state: {
      name,
      avatar: draft.avatar,
      groups,
      hasIncompleteDraftError,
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
