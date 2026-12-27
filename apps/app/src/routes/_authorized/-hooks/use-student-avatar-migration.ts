import { useQueryClient } from "@tanstack/react-query"
import { useRouteContext, useRouter } from "@tanstack/react-router"
import { useEffect, useEffectEvent, useRef } from "react"

import { getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey } from "#/api/hooks/useGetBalanceLeaderboardStudentLeaderboardBalanceGet"
import { getCurrentUserAuthMeGetQueryKey } from "#/api/hooks/useGetCurrentUserAuthMeGet"
import { useGetStudentByIdStudentStudentIdGet } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { invalidateQueries } from "#/lib/invalidate-queries"
import { AVATARS } from "#/routes/-constants"
import { SESSION_QUERY_KEY } from "#/routes/-lib/get-session"

import { useOwnAvatarMutation } from "./use-own-avatar-mutation"

const isAvailableAvatar = (avatar: unknown) => AVATARS.some((candidate) => candidate === avatar)

export const useStudentAvatarMigration = () => {
  const context = useRouteContext({ from: "/_authorized" })
  const router = useRouter()

  const attemptedStudentIdRef = useRef<number | null>(null)

  const queryClient = useQueryClient()
  const user = context.user
  const sessionAvatar = "avatar" in user ? user.avatar : null
  const shouldMigrate = user.role === "student" && !isAvailableAvatar(sessionAvatar)
  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    { path: { student_id: user.id } },
    { query: { enabled: shouldMigrate } },
  )
  const avatarMutation = useOwnAvatarMutation(user.id)

  const handleMigration = useEffectEvent(async () => {
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)] ?? AVATARS[0]
    try {
      const profile = await avatarMutation.mutateAsync({
        path: { student_id: user.id },
        body: { new_avatar: avatar },
      })
      const session = queryClient.getQueryData<typeof user>(SESSION_QUERY_KEY)
      if (session?.role !== "student" || session.id !== user.id) return

      queryClient.setQueryData(studentQuery.queryKey, profile)
      queryClient.setQueryData(SESSION_QUERY_KEY, { ...session, avatar: profile.avatar })
      await invalidateQueries(queryClient, [
        getCurrentUserAuthMeGetQueryKey(),
        getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey(),
      ])
      await router.invalidate()
    } catch {}
  })

  useEffect(() => {
    if (!shouldMigrate || attemptedStudentIdRef.current === user.id) return
    if (!studentQuery.isSuccess || studentQuery.isFetching) return
    if (studentQuery.data.id !== user.id || isAvailableAvatar(studentQuery.data.avatar)) return

    attemptedStudentIdRef.current = user.id
    void handleMigration()
  }, [shouldMigrate, studentQuery.data, studentQuery.isFetching, studentQuery.isSuccess, user.id])
}
