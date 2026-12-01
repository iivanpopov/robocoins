import { useTranslate } from '@kanjou/react'
import { useSelector } from '@tanstack/react-form'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'

import { useGetAllStudentsStudentGet } from '#/api/hooks/useGetAllStudentsStudentGet'
import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { useAppForm } from '#/lib/form'
import { UKRAINIAN_LOCALE } from '#/routes/-constants'
import { getApiErrorKind } from '#/routes/_authorized/_navigation/_admin/admin/-utils'

import { CorrectionStateSchema, TariffStateSchema } from '../-schemas'
import { getInvalidTariffReasonKeys } from '../-utils'
import type { LocalCorrectionDraft, LocalTariffDraft } from '../../-types'

interface CorrectionValues {
  studentId: string
  amount: string
  explanation: string
}

interface TariffValues {
  tariffs: Record<string, string>
}

export const useLocalSettingsPage = () => {
  const [correctionDraft, setCorrectionDraft] = useState<LocalCorrectionDraft | null>(null)
  const [tariffDraft, setTariffDraft] = useState<LocalTariffDraft | null>(null)

  const t = useTranslate()

  const studentsQuery = useGetAllStudentsStudentGet()
  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet()

  const correctionDefaults: CorrectionValues = { studentId: '', amount: '', explanation: '' }
  const tariffDefaults: TariffValues = { tariffs: {} }
  const correctionForm = useAppForm({
    defaultValues: correctionDefaults,
    validators: { onChange: CorrectionStateSchema },
    listeners: { onChange: () => setCorrectionDraft(null) },
    onSubmit: (submission) => {
      const value = submission.value
      const student = (studentsQuery.data ?? []).find(
        (candidate) => String(candidate.id) === value.studentId,
      )
      if (!student) return

      setCorrectionDraft({
        studentName: student.name,
        amount: Number(value.amount.replace(',', '.')),
        explanation: value.explanation.trim(),
      })
    },
  })

  const tariffForm = useAppForm({
    defaultValues: tariffDefaults,
    validators: { onChange: TariffStateSchema },
    listeners: { onChange: () => setTariffDraft(null) },
    onSubmit: (submission) => {
      const reasonCount = Object.values(submission.value.tariffs).filter(
        (tariff) => !!tariff,
      ).length
      if (!reasonCount) return
      setTariffDraft({ reasonCount })
    },
  })

  const studentId = useSelector(correctionForm.store, (formState) => formState.values.studentId)
  const tariffValues = useSelector(tariffForm.store, (formState) => formState.values.tariffs)

  const handleCorrectionSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    void correctionForm.handleSubmit()
  }

  const handleCorrectionReset = () => {
    setCorrectionDraft(null)
    correctionForm.reset()
  }

  const handleTariffSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!configuredTariffCount) return
    void tariffForm.handleSubmit()
  }

  const handleTariffReset = () => {
    setTariffDraft(null)
    tariffForm.reset()
  }

  const handleRetryStudents = () => {
    if (studentsQuery.isFetching) return
    void studentsQuery.refetch()
  }

  const handleRetryReasons = () => {
    if (reasonsQuery.isFetching) return
    void reasonsQuery.refetch()
  }

  const handleLogin = () => {
    window.location.assign('/login')
  }

  const students = (studentsQuery.data ?? []).toSorted((first, second) =>
    first.name.localeCompare(second.name, UKRAINIAN_LOCALE),
  )
  const studentItems = students.map((student) => ({
    value: String(student.id),
    label: `${student.name} · ${t('coins.unit', { count: student.balance })}`,
  }))
  const selectedStudent = students.find((student) => String(student.id) === studentId) ?? null
  const reasons = reasonsQuery.data?.reasons ?? []
  const configuredTariffCount = Object.values(tariffValues).filter((tariff) => !!tariff).length
  const invalidTariffReasonKeys = getInvalidTariffReasonKeys(tariffValues)
  const studentsErrorKind = studentsQuery.error ? getApiErrorKind(studentsQuery.error) : null
  const reasonsErrorKind = reasonsQuery.error ? getApiErrorKind(reasonsQuery.error) : null

  return {
    state: {
      students,
      studentItems,
      selectedStudent,
      correctionDraft,
      tariffDraft,
      reasons,
      configuredTariffCount,
      invalidTariffReasonKeys,
      studentsIsPending: studentsQuery.isPending,
      studentsIsError: studentsQuery.isError,
      studentsErrorKind,
      studentsIsFetching: studentsQuery.isFetching,
      reasonsIsPending: reasonsQuery.isPending,
      reasonsIsError: reasonsQuery.isError,
      reasonsErrorKind,
      reasonsIsFetching: reasonsQuery.isFetching,
    },
    queries: { students: studentsQuery, reasons: reasonsQuery },
    functions: {
      handleCorrectionSubmit,
      handleCorrectionReset,
      handleTariffSubmit,
      handleTariffReset,
      handleRetryStudents,
      handleRetryReasons,
      handleLogin,
    },
    features: { correctionForm, tariffForm },
  }
}
