import { useTranslate } from '@kanjou/react'
import { useState } from 'react'

import { useGetAllStudentsStudentGet } from '#/api/hooks/useGetAllStudentsStudentGet'
import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { useForm } from '#/hooks/use-form'
import { UKRAINIAN_LOCALE } from '#/routes/-constants'

import type { LocalCorrectionDraft, LocalTariffDraft } from '../../-lib/operations'

import { getInvalidTariffReasonKeys } from '../-lib/tariff'
import { CorrectionStateSchema, TariffStateSchema } from '../-schemas'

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
  const correctionForm = useForm({
    initialValues: correctionDefaults,
    schema: CorrectionStateSchema,
    shouldValidateOnChange: true,
  })

  const tariffForm = useForm({
    initialValues: tariffDefaults,
    schema: TariffStateSchema,
    shouldValidateOnChange: true,
  })

  const studentId = correctionForm.values.studentId
  const tariffValues = tariffForm.values.tariffs

  const handleCorrectionSubmit = correctionForm.handleSubmit((value) => {
    const student = (studentsQuery.data ?? []).find(
      (candidate) => String(candidate.id) === value.studentId,
    )
    if (!student) return

    setCorrectionDraft({
      studentName: student.name,
      amount: Number(value.amount.replace(',', '.')),
      explanation: value.explanation.trim(),
    })
  })

  const handleCorrectionReset = () => {
    setCorrectionDraft(null)
    correctionForm.reset()
  }

  const handleTariffSubmit = tariffForm.handleSubmit((value) => {
    const reasonCount = Object.values(value.tariffs).filter((tariff) => !!tariff).length
    if (!reasonCount) return
    setTariffDraft({ reasonCount })
  })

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

  const students = (studentsQuery.data ?? []).toSorted((first, second) =>
    first.name.localeCompare(second.name, UKRAINIAN_LOCALE),
  )
  const studentItems = students.map((student) => ({
    value: String(student.id),
    label: `${student.name} · ${t('coins.amount', { count: student.balance })} ${t('coins.unit', { count: student.balance })}`,
  }))
  const selectedStudent = students.find((student) => String(student.id) === studentId) ?? null
  const reasons = reasonsQuery.data?.reasons ?? []
  const configuredTariffCount = Object.values(tariffValues).filter(
    (tariff) => !!tariff.trim(),
  ).length
  const invalidTariffReasonKeys = getInvalidTariffReasonKeys(tariffValues)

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
      studentsIsFetching: studentsQuery.isFetching,
      reasonsIsPending: reasonsQuery.isPending,
      reasonsIsError: reasonsQuery.isError,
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
    },
    features: { correctionForm, tariffForm },
  }
}
