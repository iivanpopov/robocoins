import { useTranslate } from '@kanjou/react'

import CheckCircleBoldIcon from '~icons/ph/check-circle-bold'

import type { GroupPracticeAwardResponse } from '#/api/types'

import { Button, Loader } from '#/components/ui'
import { formatSignedAmount } from '#/routes/-lib/format-signed-amount'

import styles from './practice-result.module.css'

const getSignedAmount = (
  transaction: GroupPracticeAwardResponse['students'][number]['transaction'],
) => {
  if (transaction.operation === 'deposit') return transaction.amount
  return -transaction.amount
}

export interface PracticeResultProps {
  result: GroupPracticeAwardResponse
  studentNames: Map<number, string>
  groupStudentsCount: number
  hasRefreshError: boolean
  isRefreshing: boolean
  onReset: () => void
  onRefreshData: () => void
}

export const PracticeResult = (props: PracticeResultProps) => {
  const t = useTranslate()

  return (
    <div className={styles.result}>
      <header className={styles.header}>
        <span aria-hidden="true" className={styles.icon}>
          <CheckCircleBoldIcon />
        </span>
        <div className={styles.heading}>
          <h2 className={styles.title}>{t('admin.operations.practice.result.title')}</h2>
          <p className={styles.description}>
            {t('admin.operations.practice.result.affected', {
              count: props.result.affected_students,
            })}
          </p>
        </div>
      </header>

      {props.result.affected_students !== props.result.students.length && (
        <p className={styles.note}>
          {t('admin.operations.practice.result.returned', { count: props.result.students.length })}
        </p>
      )}

      {props.groupStudentsCount > props.result.affected_students && (
        <p className={styles.note}>
          {t('admin.operations.practice.result.partial', {
            affected: props.result.affected_students,
            total: props.groupStudentsCount,
          })}
        </p>
      )}

      {!props.result.students.length && (
        <p className={styles.empty}>{t('admin.operations.practice.result.empty')}</p>
      )}

      {!!props.result.students.length && (
        <ol className={styles.list}>
          {props.result.students.map((student) => (
            <li key={student.student_id} className={styles.item}>
              <span className={styles.name}>
                {props.studentNames.get(student.student_id) ??
                  t('admin.operations.student-fallback', { id: student.student_id })}
              </span>
              <span className={styles.amount}>
                {formatSignedAmount(getSignedAmount(student.transaction))}
              </span>
              <span className={styles.balance}>
                {t('admin.operations.result.new-balance', { count: student.balance })}
              </span>
            </li>
          ))}
        </ol>
      )}

      {props.hasRefreshError && (
        <div className={styles.refresh} role="alert">
          <p>{t('admin.operations.result.refresh-error')}</p>
          <Button
            variant="ghost"
            onClick={props.onRefreshData}
            disabled={props.isRefreshing}
            aria-busy={props.isRefreshing}
          >
            {props.isRefreshing && <Loader />}
            {t('admin.balance.refresh.action')}
          </Button>
        </div>
      )}

      <Button variant="ghost" onClick={props.onReset}>
        {t('admin.operations.practice.result.new')}
      </Button>
    </div>
  )
}
