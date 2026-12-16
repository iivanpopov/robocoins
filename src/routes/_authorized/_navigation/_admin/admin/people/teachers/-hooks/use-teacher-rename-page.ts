import { useParams } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { useForm } from '#/hooks/use-form'

import { RenameTeacherStateSchema } from '../-schemas'

import { useTeacherRecord } from './use-teacher-record'

export const useTeacherRenamePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/teachers/$userId/rename/',
  })

  const teacherId = params.userId

  const [renamedName, setRenamedName] = useState<string | null>(null)
  const syncedTeacherIdRef = useRef<number | null>(null)

  const teacherData = useTeacherRecord(teacherId)

  const form = useForm({
    initialValues: { name: '' },
    schema: RenameTeacherStateSchema,
    shouldValidateOnChange: true,
  })

  const handleSyncName = useEffectEvent((name: string) => {
    form.handleChange('name', name)
  })

  useEffect(() => {
    if (!teacherData.state.isAvailable) return
    if (syncedTeacherIdRef.current === teacherId) return
    syncedTeacherIdRef.current = teacherId
    handleSyncName(teacherData.state.name)
  }, [teacherData.state.isAvailable, teacherData.state.name, teacherId])

  const handleSubmit = form.handleSubmit((values) => {
    if (!teacherData.state.isAvailable || renamedName) return
    setRenamedName(values.name.trim())
  })

  const proposedName = form.values.name
  const isUnchanged =
    teacherData.state.isAvailable && proposedName.trim() === teacherData.state.name

  return {
    state: {
      ...teacherData.state,
      proposedName,
      renamedName,
      isUnchanged,
    },
    queries: teacherData.queries,
    functions: {
      handleSubmit,
      handleRetry: teacherData.functions.handleRetry,
    },
    features: { form },
  }
}
