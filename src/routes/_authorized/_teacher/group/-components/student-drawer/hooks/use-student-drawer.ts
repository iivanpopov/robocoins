import { useNavigate } from '@tanstack/react-router'

import type { StudentDrawerProps } from '../student-drawer'

export const useStudentDrawer = (props: StudentDrawerProps) => {
  const navigate = useNavigate()

  const handleOpenChange = (isOpen: boolean) => {
    props.onOpenChange(isOpen)
  }

  const handleClose = () => {
    handleOpenChange(false)
  }

  const navigateToStudent = (path: '/student/$studentId' | '/student/$studentId/edit') => {
    if (!props.student) return
    props.onOpenChange(false)
    void navigate({
      to: path,
      params: { studentId: props.student.id },
      search: { fromGroupId: props.groupId },
    })
  }

  const handleViewProfile = () => {
    navigateToStudent('/student/$studentId')
  }

  const handleEditStudent = () => {
    navigateToStudent('/student/$studentId/edit')
  }

  const handleViewHistory = () => {
    if (!props.student) return
    void navigate({
      to: '/group/$groupId/student/$studentId/history',
      params: { groupId: props.groupId, studentId: props.student.id },
    })
  }

  return {
    groupId: props.groupId,
    handleOpenChange,
    handleClose,
    handleViewProfile,
    handleEditStudent,
    handleViewHistory,
  }
}
