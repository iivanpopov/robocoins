import { useTranslate } from "@kanjou/react"
import { useQueryClient } from "@tanstack/react-query"
import { useParams } from "@tanstack/react-router"
import { useState } from "react"

import { useAwardGroupPracticeCompletedGroupIdGroupIdPracticeCompletedPost } from "#/api/hooks/useAwardGroupPracticeCompletedGroupIdGroupIdPracticeCompletedPost"
import { useGetCoursesCourseGet } from "#/api/hooks/useGetCoursesCourseGet"
import {
  getGroupByIdGroupIdGroupIdGetQueryKey,
  useGetGroupByIdGroupIdGroupIdGet,
} from "#/api/hooks/useGetGroupByIdGroupIdGroupIdGet"
import { toast } from "#/components/ui"
import { useDisclosure } from "#/hooks/use-disclosure"
import { AVATARS } from "#/routes/-constants"
import { parseGroupSchedule } from "#/routes/-lib/parse-group-schedule"
import { invalidateStudentBalanceQueries } from "#/routes/_authorized/-lib/invalidate-student-balance-queries"

import { StudentSortOrder } from "../-constants"

export const useGroupStudentsPage = () => {
  const params = useParams({ from: "/_authorized/_teacher/group/$groupId/" })

  const [searchQuery, setSearchQuery] = useState("")
  const [sortOrder, setSortOrder] = useState<StudentSortOrder>(StudentSortOrder.NameAsc)
  const practiceDialog = useDisclosure()
  const awardDrawer = useDisclosure()
  const [awardTarget, setAwardTarget] = useState<{ id: number; name: string } | null>(null)
  // oxlint-disable-next-line react/hook-use-state
  const [now] = useState(Date.now)

  const t = useTranslate()
  const queryClient = useQueryClient()
  const coursesQuery = useGetCoursesCourseGet()
  const groupQuery = useGetGroupByIdGroupIdGroupIdGet(
    {
      path: { group_id: Number(params.groupId) },
    },
    { query: { throwOnError: true } },
  )
  const awardPracticeMutation = useAwardGroupPracticeCompletedGroupIdGroupIdPracticeCompletedPost({
    mutation: {
      retry: false,
    },
  })

  const handlePracticeDialogOpenChange = (isOpen: boolean) => {
    if (awardPracticeMutation.isPending) return
    if (isOpen) awardPracticeMutation.reset()
    practiceDialog.toggle(isOpen)
  }

  const handleAwardPractice = async () => {
    if (
      awardPracticeMutation.isPending ||
      !groupQuery.isSuccess ||
      !groupQuery.data.students?.length
    ) {
      return
    }
    const groupPath = { group_id: Number(params.groupId) }
    try {
      const data = await awardPracticeMutation.mutateAsync({ path: groupPath })
      practiceDialog.close()
      toast.add({
        title: t("group.practice.success", { count: data.affected_students }),
        type: "success",
      })
      await invalidateStudentBalanceQueries(
        queryClient,
        data.students.map((student) => student.student_id),
      )
    } catch {
      void queryClient.invalidateQueries({
        queryKey: getGroupByIdGroupIdGroupIdGetQueryKey({ path: groupPath }),
      })
    }
  }

  const handleOpenAwardDrawer = (student: { id: number; name: string }) => {
    setAwardTarget({ id: student.id, name: student.name })
    awardDrawer.open()
  }

  const handleAwardDrawerOpenChange = (isOpen: boolean) => {
    awardDrawer.toggle(isOpen)
  }

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
  }

  const handleSortChange = (nextSortOrder: StudentSortOrder) => {
    setSortOrder(nextSortOrder)
  }

  const handleRetry = () => {
    void groupQuery.refetch()
    void coursesQuery.refetch()
  }

  const rawStudents = groupQuery.data?.students ?? []
  const students: Array<(typeof rawStudents)[number] & { avatar: (typeof AVATARS)[number] }> = []
  for (const student of rawStudents) {
    students.push({
      ...student,
      avatar: AVATARS.find((avatar) => avatar === student.avatar) ?? AVATARS[0],
    })
  }
  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )
  const sortedStudents = filteredStudents.toSorted((first, second) => {
    if (sortOrder === StudentSortOrder.NameAsc) return first.name.localeCompare(second.name)
    if (sortOrder === StudentSortOrder.NameDesc) return second.name.localeCompare(first.name)
    if (sortOrder === StudentSortOrder.BalanceDesc) return second.balance - first.balance
    if (sortOrder === StudentSortOrder.BalanceAsc) return first.balance - second.balance
    return 0
  })
  const schedule = parseGroupSchedule(groupQuery.data?.name ?? "")

  return {
    state: {
      courseName:
        coursesQuery.data?.find((course) => course.id === groupQuery.data?.course_id)?.name ?? "",
      schedule,
      now,
      groupId: Number(params.groupId),
      students: sortedStudents,
      hasStudents: !!sortedStudents.length,
      searchQuery,
      sortOrder,
      isPracticeDialogOpen: practiceDialog.isOpen,
      isAwardDrawerOpen: awardDrawer.isOpen,
      awardTarget,
      studentsCount: students.length,
      canAwardPractice: groupQuery.isSuccess && !!students.length,
      isPending: groupQuery.isPending,
      isError: groupQuery.isError || coursesQuery.isError,
      isRetrying: groupQuery.isFetching || coursesQuery.isFetching,
    },
    queries: { group: groupQuery, courses: coursesQuery },
    mutations: { awardPractice: awardPracticeMutation },
    functions: {
      handleSearchChange,
      handleSortChange,
      handleRetry,
      handlePracticeDialogOpenChange,
      handleAwardPractice,
      handleOpenAwardDrawer,
      handleAwardDrawerOpenChange,
    },
  }
}
