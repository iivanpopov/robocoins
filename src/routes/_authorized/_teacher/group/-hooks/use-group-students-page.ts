import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useState } from 'react'

import type { StudentProfileResponse } from '#/api/types'

import { useAwardGroupPracticeCompletedGroupIdGroupIdPracticeCompletedPost } from '#/api/hooks/useAwardGroupPracticeCompletedGroupIdGroupIdPracticeCompletedPost'
import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'
import {
  getGroupByIdGroupIdGroupIdGetQueryKey,
  useGetGroupByIdGroupIdGroupIdGet,
} from '#/api/hooks/useGetGroupByIdGroupIdGroupIdGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey } from '#/api/hooks/useGetStudentBalanceByIdStudentStudentIdBalanceGet'
import { getStudentByIdStudentStudentIdGetQueryKey } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey } from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import { toast } from '#/components/ui'
import { useDisclosure } from '#/hooks/use-disclosure'
import { type Avatar, AVATARS } from '#/routes/-constants'
import { parseGroupSchedule } from '#/routes/-lib/parse-group-schedule'

import { StudentSortOrder } from '../-constants'

export const useGroupStudentsPage = () => {
  const params = useParams({ from: '/_authorized/_teacher/group/$groupId' })

  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState<StudentSortOrder>(StudentSortOrder.NameAsc)
  const drawer = useDisclosure()
  const practiceDialog = useDisclosure()
  const [selectedStudent, setSelectedStudent] = useState<
    (StudentProfileResponse & { avatar: Avatar }) | null
  >(null)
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
    )
      return
    const groupPath = { group_id: Number(params.groupId) }
    try {
      const data = await awardPracticeMutation.mutateAsync({ path: groupPath })
      practiceDialog.close()
      toast.add({
        title: t('group.practice.success', { count: data.affected_students }),
        type: 'success',
      })
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getGroupByIdGroupIdGroupIdGetQueryKey({ path: groupPath }),
        }),
        ...data.students.flatMap((student) => {
          const path = { student_id: student.student_id }
          return [
            queryClient.invalidateQueries({
              queryKey: getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
                path,
              }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey({ path }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentByIdStudentStudentIdGetQueryKey({ path }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey({
                path,
              }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey({
                path,
              }),
            }),
          ]
        }),
      ])
    } catch {
      void queryClient.invalidateQueries({
        queryKey: getGroupByIdGroupIdGroupIdGetQueryKey({ path: groupPath }),
      })
    }
  }

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
  }

  const handleSortChange = (nextSortOrder: StudentSortOrder) => {
    setSortOrder(nextSortOrder)
  }

  const handleSelectStudent = (student: StudentProfileResponse & { avatar: Avatar }) => {
    setSelectedStudent(student)
    drawer.open()
  }

  const handleDrawerOpenChange = (isOpen: boolean) => {
    drawer.toggle(isOpen)
  }

  const handleDrawerOpenChangeComplete = (isOpen: boolean) => {
    if (!isOpen) setSelectedStudent(null)
  }

  const handleRetry = () => {
    void groupQuery.refetch()
    void coursesQuery.refetch()
  }

  const students = (groupQuery.data?.students ?? []).map((student) => ({
    ...student,
    avatar: AVATARS.find((avatar) => avatar === student.avatar) ?? AVATARS[0],
  }))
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
  const schedule = parseGroupSchedule(groupQuery.data?.name ?? '')

  return {
    state: {
      courseName:
        coursesQuery.data?.find((course) => course.id === groupQuery.data?.course_id)?.name ?? '',
      schedule,
      now,
      groupId: Number(params.groupId),
      students: sortedStudents,
      hasStudents: !!sortedStudents.length,
      selectedStudent:
        students.find((student) => student.id === selectedStudent?.id) ?? selectedStudent,
      searchQuery,
      sortOrder,
      isDrawerOpen: drawer.isOpen,
      isPracticeDialogOpen: practiceDialog.isOpen,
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
      handleSelectStudent,
      handleDrawerOpenChange,
      handleDrawerOpenChangeComplete,
      handleRetry,
      handlePracticeDialogOpenChange,
      handleAwardPractice,
    },
  }
}
