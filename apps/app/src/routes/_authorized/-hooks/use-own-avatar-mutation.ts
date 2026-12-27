import { useEditStudentAvatarStudentStudentIdAvatarPatch } from "#/api/hooks/useEditStudentAvatarStudentStudentIdAvatarPatch"

export const useOwnAvatarMutation = (studentId: number) =>
  useEditStudentAvatarStudentStudentIdAvatarPatch({
    mutation: { retry: false, scope: { id: `student-avatar-${studentId}` } },
  })
