import { useQueryClient } from "@tanstack/react-query"
import { useRouteContext, useRouter } from "@tanstack/react-router"
import { useEffect, useEffectEvent, useRef } from "react"

import { getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey } from "#/api/hooks/useGetBalanceLeaderboardStudentLeaderboardBalanceGet"
import { getCurrentUserAuthMeGetQueryKey } from "#/api/hooks/useGetCurrentUserAuthMeGet"
import { getStudentByIdStudentStudentIdGetQueryOptions } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { invalidateQueries } from "#/lib/invalidate-queries"
import { AVATARS } from "#/routes/-constants"
import { SESSION_QUERY_KEY } from "#/routes/-lib/get-session"

import { getRandomAvatar } from "../-lib/get-random-avatar"
import { useOwnAvatarMutation } from "./use-own-avatar-mutation"

const isAvailableAvatar = (avatar: unknown) => AVATARS.some((candidate) => candidate === avatar)

export const useStudentAvatarMigration = () => {
  const context = useRouteContext({ from: "/_authorized" })
  const router = useRouter()

  const attemptedStudentIdRef = useRef<number | null>(null)

  const queryClient = useQueryClient()
  const avatarMutation = useOwnAvatarMutation(context.user.id)

  const user = context.user
  const sessionAvatar = "avatar" in user ? user.avatar : null
  const shouldMigrate = user.role === "student" && !isAvailableAvatar(sessionAvatar)

  const handleMigration = useEffectEvent(async () => {
    const path = { student_id: user.id }
    const student = getStudentByIdStudentStudentIdGetQueryOptions({ path })
    const cachedProfile = queryClient.getQueryData(student.queryKey)
    if (isAvailableAvatar(cachedProfile?.avatar)) return

    try {
      const profile = await avatarMutation.mutateAsync({
        path,
        body: { new_avatar: getRandomAvatar(Math.random()) },
      })
      const session = queryClient.getQueryData<typeof user>(SESSION_QUERY_KEY)
      if (session?.role !== "student" || session.id !== user.id) return

      queryClient.setQueryData(student.queryKey, profile)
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

    attemptedStudentIdRef.current = user.id
    void handleMigration()
  }, [shouldMigrate, user.id])
}
