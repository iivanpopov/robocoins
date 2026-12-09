import { useNavigate, useParams } from '@tanstack/react-router'

import { useGetStudentByIdStudentStudentIdGet } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { AVATARS } from '#/routes/-constants/constants'

export const usePublicProfilePage = () => {
  const navigate = useNavigate()
  const params = useParams({ from: '/_authorized/profile/$studentId/' })

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: params.studentId },
    },
    { query: { throwOnError: true } },
  )

  const handleBack = () => {
    void navigate({ to: '/' })
  }

  const handleRetry = () => {
    if (studentQuery.isError && !studentQuery.isFetching) void studentQuery.refetch()
  }

  const profile = studentQuery.data ?? null
  const avatar = AVATARS.find((candidate) => candidate === profile?.avatar) ?? AVATARS[0]
  const avatarRing = profile?.avatar_ring ?? null

  return {
    state: {
      profile,
      avatar,
      avatarRing,
    },
    queries: { student: studentQuery },
    functions: {
      handleBack,
      handleRetry,
    },
  }
}
